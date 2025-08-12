<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Banner;
use Illuminate\Support\Facades\Storage;

class BannerController extends Controller
{
    public function store(Request $request)
    {
        $request->validate([
            'image' => 'required|image|max:2048', // validate image max 2MB
        ]);

        $path = $request->file('image')->store('banners', 'public');

        $banner = Banner::create([
            'image_path' => $path,
        ]);

        return response()->json(['message' => 'Banner uploaded successfully', 'banner' => $banner]);
    }

    public function index()
    {
        return Banner::all();
    }

    /**
     * Delete a banner and its image file
     */
    public function destroy($id)
    {
        $banner = Banner::findOrFail($id);

        // Delete the image file from storage
        if (Storage::disk('public')->exists($banner->image_path)) {
            Storage::disk('public')->delete($banner->image_path);
        }

        // Delete the banner record
        $banner->delete();

        return response()->json(['message' => 'Banner deleted successfully']);
    }
}
