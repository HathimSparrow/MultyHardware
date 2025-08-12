<?php

namespace App\Http\Controllers;

use App\Models\Category;
use Illuminate\Http\Request;

class CategoryController extends Controller
{
    // ✅ Store a new category
    public function store(Request $request)
    {
        $request->validate([
            'name' => 'required|string|max:255',
            'parent_id' => 'nullable|exists:categories,id'
        ]);

        Category::create([
            'name' => $request->name,
            'parent_id' => $request->parent_id,
        ]);

        return response()->json(['message' => 'Category created']);
    }

    // ✅ Fetch all categories
    public function index()
    {
        return response()->json(Category::all());
    }

    public function getCategoryTree()
{
    $categories = Category::all();

    $tree = $this->buildTree($categories);
    return response()->json($tree);
}

private function buildTree($categories, $parentId = null)
{
    $branch = [];

    foreach ($categories as $category) {
        if ($category->parent_id == $parentId) {
            $children = $this->buildTree($categories, $category->id);
            $node = [
                'id' => $category->id,
                'name' => $category->name,
                'parent_id' => $category->parent_id,
            ];

            if ($children) {
                $node['children'] = $children;
            }

            $branch[] = $node;
        }
    }

    return $branch;
}

}

