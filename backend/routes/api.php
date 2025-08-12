<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\ProductController;
use App\Http\Controllers\CategoryController;
use App\Http\Controllers\BannerController;
use App\Http\Controllers\Auth\RegisterController;
use App\Http\Controllers\Auth\LoginController;
use App\Http\Controllers\OrderController;
use App\Http\Controllers\CartController;

/*
|--------------------------------------------------------------------------
| API Routes
|--------------------------------------------------------------------------
|
| Here is where you can register API routes for your application. These
| routes are loaded by the RouteServiceProvider within a group which
| is assigned the "api" middleware group. Enjoy building your API!
|
*/

// use App\Http\Controllers\API\CheckoutController;

// Route::middleware('auth:sanctum')->post('/checkout', [CheckoutController::class, 'store']);



Route::get('/products', [ProductController::class, 'index']);


Route::delete('/admin/products/{id}', [ProductController::class, 'destroy']);

Route::get('/orders', [OrderController::class, 'index']);
Route::put('/orders/{id}/status', [OrderController::class, 'updateStatus']);


Route::delete('/cart/{id}', [CartController::class, 'destroy']);


Route::get('/cart/{clerk_id}', [CartController::class, 'index']);
Route::post('/cart', [CartController::class, 'store']);

Route::post('/checkout', [OrderController::class, 'checkout']);


Route::post('/register', [AuthController::class, 'register']);
Route::get('/products/{id}', [ProductController::class, 'show']);

// routes/api.php
Route::get('/related-products', [ProductController::class, 'relatedProducts']);




Route::post('/login', [LoginController::class, 'login']);

// Protected logout route
Route::middleware('auth:sanctum')->post('/logout', [LoginController::class, 'logout']);


Route::post('/register', [RegisterController::class, 'register']);
Route::post('/verify-email', [RegisterController::class, 'verifyCode']);

Route::get('/banners', [BannerController::class, 'index']);

Route::post('/banners', [BannerController::class, 'store']);
Route::delete('/banners/{id}', [BannerController::class, 'destroy']);


Route::apiResource('categories', CategoryController::class)->only(['index', 'store']);
Route::get('/categories/tree', [CategoryController::class, 'getCategoryTree']);

Route::post('/admin/products', [ProductController::class, 'store']);


Route::post('/admin/categories', [CategoryController::class, 'store']);
Route::get('/admin/categories', [CategoryController::class, 'index']);


Route::get('/admin/products', [ProductController::class, 'index']);
Route::patch('/admin/products/{id}/status', [ProductController::class, 'toggleStatus']);


Route::put('/admin/products/{id}', [ProductController::class, 'update']);




Route::middleware('auth:sanctum')->get('/user', function (Request $request) {
    return $request->user();
});
