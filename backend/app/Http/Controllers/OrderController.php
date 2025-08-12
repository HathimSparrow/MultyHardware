<?php

namespace App\Http\Controllers;

use App\Models\Order;
use App\Models\OrderItem;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Illuminate\Support\Facades\Log;

class OrderController extends Controller
{
    public function checkout(Request $request)
    {
        Log::info('Checkout request data: ', $request->all());

        // Validate request
        $validated = $request->validate([
            'first_name'     => 'required|string|max:255',
            'last_name'      => 'required|string|max:255',
            'email'          => 'required|email|max:255',
            'phone_number'   => 'required|string|max:20',
            'country'        => 'required|string|max:100',
            'city'           => 'required|string|max:100',
            'address'        => 'required|string',
            'items'          => 'required|array|min:1',
            'items.*.product_id' => 'required|integer|exists:products,id',
            'items.*.quantity'   => 'required|integer|min:1',
            'items.*.choice' => 'nullable|string|max:255',
            'total_amount'   => 'required|numeric|min:1',
            'payment_method' => 'required|string|max:50',
        ]);

        // Find or create user by email
        $user = User::firstOrCreate(
            ['email' => $validated['email']],
            [
                'first_name'   => $validated['first_name'],
                'last_name'    => $validated['last_name'],
                'phone_number' => $validated['phone_number'],
                'country'      => $validated['country'],
                'city'         => $validated['city'],
                'name'         => $validated['first_name'] . ' ' . $validated['last_name'],
                'password'     => bcrypt(Str::random(10)),
                'is_verified'  => 1,
            ]
        );

        try {
            // Create Order
            $order = Order::create([
                'order_id' => 'ORD-' . strtoupper(Str::random(8)),
                'user_id' => $user->id,
                'amount' => $validated['total_amount'],
                'address' => $validated['address'],
                'phone' => $validated['phone_number'],
                'payment_method' => $validated['payment_method'],
                'status' => 'processing',
            ]);

            foreach ($validated['items'] as $item) {
                $order->items()->create([
                    'product_id' => $item['product_id'],
                    'quantity' => $item['quantity'],
                    'choice'     => $item['choice'] ?? null,  
                ]);
}

        } catch (\Exception $e) {
            Log::error('Order creation failed: ' . $e->getMessage());
            return response()->json(['error' => 'Order creation failed'], 500);
        }

        return response()->json([
            'message' => 'Order placed successfully',
            'order'   => $order->load('items.product')
        ], 201);
    }


    public function updateStatus(Request $request, $id)
{
    $request->validate([
        'status' => 'required|string|in:processing,dispatched,delivered,cancelled',
    ]);

    $order = \App\Models\Order::findOrFail($id);
    $order->status = $request->status;
    $order->save();

    return response()->json(['message' => 'Order status updated successfully']);
}


public function index()
{
    $orders = \App\Models\Order::with(['items.product', 'user'])->orderBy('created_at', 'desc')->get();

    return response()->json($orders);
}

}
