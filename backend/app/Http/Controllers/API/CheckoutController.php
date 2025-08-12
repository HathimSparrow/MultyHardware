<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;

class CheckoutController extends Controller
{
    public function store(Request $request)
{
    $request->validate([
        'product_id' => 'required|integer',
        'quantity' => 'required|integer|min:1',
        'amount' => 'required|numeric',
        'address' => 'required|string',
        'phone' => 'required|string',
        'payment_method' => 'required|string',
    ]);

    $order = new Order();
    $order->order_id = uniqid('ORD-');
    $order->user_id = auth()->id();
    $order->product_id = $request->product_id;
    $order->quantity = $request->quantity;
    $order->amount = $request->amount;
    $order->address = $request->address;
    $order->phone = $request->phone;
    $order->payment_method = $request->payment_method;
    $order->status = 'processing';
    $order->save();

    return response()->json(['message' => 'Order placed successfully!'], 200);
}

}
