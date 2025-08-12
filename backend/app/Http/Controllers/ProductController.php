<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Product;
use Illuminate\Support\Facades\Storage;

class ProductController extends Controller
{
    // ✅ Store a new product
    public function store(Request $request)
    {
        $request->validate([
            'title' => 'required|string',
            'images' => 'required|array',
            'images.*' => 'image|max:2048',
            'stock' => 'required|integer|min:0',
            'in_stock' => 'required|boolean',
            'price' => 'required|numeric|min:0',
            'choices' => 'required|string',
            'description' => 'nullable|string',
            'category_id' => 'required|integer|exists:categories,id',
        ]);

        $imagePaths = [];
        if ($request->hasFile('images')) {
            foreach ($request->file('images') as $image) {
                $path = $image->store('products', 'public');
                $imagePaths[] = $path;
            }
        }

        $product = Product::create([
            'title' => $request->title,
            'images' => json_encode($imagePaths),
            'stock' => $request->stock,
            'in_stock' => $request->in_stock,
            'price' => $request->price,
            'choices' => $request->choices,
            'description' => $request->description,
            'category_id' => $request->category_id,
            'active' => true,
        ]);

        return response()->json(['message' => 'Product created successfully']);
    }

public function index(Request $request)
{
    $query = Product::query()->with('category');

    // 🔍 Search by title
    if ($request->filled('search')) {
        $query->where('title', 'like', '%' . $request->search . '%');
    }

    // 📂 Filter by category or its children
    if ($request->filled('category')) {
        $categoryId = $request->category;

        // Include products in child categories too
        $categoryIds = Category::where('id', $categoryId)
            ->orWhere('parent_id', $categoryId)
            ->pluck('id');

        $query->whereIn('category_id', $categoryIds);
    }

    // ✅ Only active products
    $query->where('active', true);

    // 🧾 Fetch products
    $products = $query->get();

    // 🖼 Transform image paths
    $products->transform(function ($product) {
        if (is_string($product->images)) {
            $product->images = json_decode($product->images);
        }

        $product->images = array_map(function ($img) {
            return filter_var($img, FILTER_VALIDATE_URL) ? $img : asset('storage/' . $img);
        }, $product->images ?? []);

        return $product;
    });

    return response()->json($products);
}






    // ✅ Toggle active/inactive status
 public function toggleStatus($id)
{
    $product = Product::findOrFail($id);
    $product->active = !$product->active;
    $product->save();

    return response()->json(['message' => 'Status updated successfully']);
}


    // ✅ Update product
    public function update(Request $request, $id)
    {
        $request->validate([
            'title' => 'required|string|max:255',
            'stock' => 'required|integer',
            'price' => 'required|numeric',
            'description' => 'nullable|string',
            'category_id' => 'nullable|exists:categories,id',
        ]);

        $product = Product::findOrFail($id);

        $product->title = $request->title;
        $product->stock = $request->stock;
        $product->price = $request->price;
        $product->description = $request->description;
        $product->category_id = $request->category_id;

        $product->save();

        return response()->json(['message' => 'Product updated successfully']);
    }

    // ✅ Show single product by ID
    public function show($id)
    {
        $product = Product::with('category')->find($id);

        if (!$product) {
            return response()->json(['message' => 'Product not found'], 404);
        }

        // Decode images if stored as JSON
        if (is_string($product->images)) {
            $product->images = json_decode($product->images);
        }

        // Append full image URLs
        $product->images = array_map(function ($img) {
            return asset('storage/' . $img);
        }, $product->images ?? []);

        return response()->json($product);
    }

    // ✅ Related products
    // ProductController.php
public function relatedProducts(Request $request)
{
    $request->validate([
        'category_id' => 'required|integer',
        'keyword' => 'nullable|string',
        'id' => 'nullable|integer',
    ]);

    $query = Product::where('category_id', $request->category_id)
        ->where('active', 1);

    if ($request->keyword) {
        $query->where('title', 'like', '%' . $request->keyword . '%');
    }

    if ($request->id) {
        $query->where('id', '!=', $request->id);
    }

    return response()->json($query->take(6)->get());
}

public function destroy($id)
{
    $product = Product::find($id);

    if (!$product) {
        return response()->json(['message' => 'Product not found'], 404);
    }

    $product->delete();

    return response()->json(['message' => 'Product deleted successfully']);
}


}
