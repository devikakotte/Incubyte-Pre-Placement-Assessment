import { PoolClient } from 'pg';
import { query, withTransaction } from '../config/db';
import { AppError } from '../utils/AppError';
import { toPurchase, toVehicle } from '../utils/mappers';
import { Purchase, PurchaseRow, UserRole, Vehicle, VehicleRow } from '../types';

export interface PurchaseResult {
  purchase: Purchase;
  vehicle: Vehicle;
}

// A purchase/order enriched with the vehicle snapshot and (for admins)
// the purchasing customer's basic info — everything the "Orders" admin
// screen and the customer "Purchase History" screen need in one call.
export interface OrderView {
  id: number;
  vehicleId: number;
  priceAtPurchase: number;
  purchasedAt: Date;
  vehicle: {
    make: string;
    model: string;
    category: string;
    imageUrl: string | null;
  } | null;
  customer?: {
    id: number;
    name: string;
    email: string;
  };
}

interface OrderRow {
  id: number;
  vehicle_id: number;
  price_at_purchase: string;
  purchased_at: Date;
  vehicle_make: string | null;
  vehicle_model: string | null;
  vehicle_category: string | null;
  vehicle_image_url: string | null;
  customer_id: number;
  customer_name: string;
  customer_email: string;
}

function toOrderView(row: OrderRow, includeCustomer: boolean): OrderView {
  return {
    id: row.id,
    vehicleId: row.vehicle_id,
    priceAtPurchase: parseFloat(row.price_at_purchase),
    purchasedAt: row.purchased_at,
    vehicle: row.vehicle_make
      ? {
          make: row.vehicle_make,
          model: row.vehicle_model as string,
          category: row.vehicle_category as string,
          imageUrl: row.vehicle_image_url
        }
      : null,
    ...(includeCustomer
      ? { customer: { id: row.customer_id, name: row.customer_name, email: row.customer_email } }
      : {})
  };
}

/**
 * Returns purchase/order history.
 *
 * - ADMIN: sees every order placed by every customer (for the
 *   Orders / Purchases admin screen), including who bought it.
 * - CUSTOMER: sees only their own orders.
 *
 * The vehicle is LEFT JOINed (not INNER JOINed) so that an order for a
 * vehicle that was later deleted still shows up in history, just
 * without vehicle details.
 */
export async function getOrders(userId: number, role: UserRole): Promise<OrderView[]> {
  const isAdmin = role === 'ADMIN';

  const sql = `
    SELECT
      p.id, p.vehicle_id, p.price_at_purchase, p.purchased_at,
      v.make AS vehicle_make, v.model AS vehicle_model,
      v.category AS vehicle_category, v.image_url AS vehicle_image_url,
      u.id AS customer_id, u.name AS customer_name, u.email AS customer_email
    FROM purchases p
    LEFT JOIN vehicles v ON v.id = p.vehicle_id
    JOIN users u ON u.id = p.user_id
    ${isAdmin ? '' : 'WHERE p.user_id = $1'}
    ORDER BY p.purchased_at DESC
  `;

  const result = await query<OrderRow>(sql, isAdmin ? [] : [userId]);
  return result.rows.map((row) => toOrderView(row, isAdmin));
}

/**
 * Purchases one unit of a vehicle for the given user.
 *
 * The existence check, quantity check, decrement, and purchase-record
 * insert all happen inside a single transaction with a row lock
 * (SELECT ... FOR UPDATE) on the vehicle row. This prevents a race
 * condition where two concurrent purchases could both read quantity=1
 * and both succeed, driving stock negative.
 */
export async function purchaseVehicle(
  userId: number,
  vehicleId: number
): Promise<PurchaseResult> {
  return withTransaction(async (client: PoolClient) => {
    const vehicleResult = await client.query<VehicleRow>(
      'SELECT * FROM vehicles WHERE id = $1 FOR UPDATE',
      [vehicleId]
    );
    const vehicleRow = vehicleResult.rows[0];

    if (!vehicleRow) {
      throw AppError.notFound(`Vehicle with id ${vehicleId} was not found`);
    }

    if (vehicleRow.quantity <= 0) {
      throw AppError.conflict('Vehicle is out of stock');
    }

    const updatedVehicleResult = await client.query<VehicleRow>(
      `UPDATE vehicles
       SET quantity = quantity - 1
       WHERE id = $1 AND quantity > 0
       RETURNING *`,
      [vehicleId]
    );

    // Defensive re-check: if this returns nothing, another transaction
    // beat us to the last unit between our SELECT and UPDATE. With the
    // FOR UPDATE lock above this should not happen, but we never assume.
    const updatedVehicleRow = updatedVehicleResult.rows[0];
    if (!updatedVehicleRow) {
      throw AppError.conflict('Vehicle is out of stock');
    }

    const purchaseResult = await client.query<PurchaseRow>(
      `INSERT INTO purchases (user_id, vehicle_id, price_at_purchase)
       VALUES ($1, $2, $3)
       RETURNING *`,
      [userId, vehicleId, vehicleRow.price]
    );

    return {
      purchase: toPurchase(purchaseResult.rows[0]),
      vehicle: toVehicle(updatedVehicleRow)
    };
  });
}

/**
 * Increases a vehicle's stock by the given (positive) quantity.
 * Admin-only — enforced by the requireAdmin middleware at the route level.
 */
export async function restockVehicle(
  vehicleId: number,
  quantityToAdd: number
): Promise<Vehicle> {
  const result = await query<VehicleRow>(
    `UPDATE vehicles
     SET quantity = quantity + $1
     WHERE id = $2
     RETURNING *`,
    [quantityToAdd, vehicleId]
  );

  const row = result.rows[0];

  if (!row) {
    throw AppError.notFound(`Vehicle with id ${vehicleId} was not found`);
  }

  return toVehicle(row);
}
