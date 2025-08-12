<?php

namespace App\Http\Controllers;

use App\Models\Cart;
use App\Models\Product;
use Illuminate\Http\Request;

class CartController extends Controller
{


public function index($clerk_id)
{
    try {
        $cartItems = Cart::with('product')->where('clerk_id', $clerk_id)->get();

        return response()->json($cartItems);
    } catch (\Exception $e) {
        \Log::error('Failed to fetch cart items', ['error' => $e->getMessage()]);
        return response()->json(['error' => 'Failed to fetch cart items'], 500);
    }
}

public function store(Request $request)
{
    $request->validate([
        'clerk_id' => 'required|string',
        'product_id' => 'required|exists:products,id',
        'quantity' => 'required|integer|min:1',
    ]);

    Cart::create([
        'clerk_id' => $request->clerk_id,
        'product_id' => $request->product_id,
        'quantity' => $request->quantity,
    ]);

    return response()->json(['message' => 'Added to cart'], 200);
}

public function destroy($id)
{
    try {
        $cartItem = Cart::findOrFail($id);
        $cartItem->delete();

        return response()->json(['message' => 'Cart item deleted successfully'], 200);
    } catch (\Exception $e) {
        \Log::error('Failed to delete cart item', ['error' => $e->getMessage()]);
        return response()->json(['error' => 'Failed to delete cart item'], 500);
    }
}


}
