<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\CashSessionController;
use App\Http\Controllers\Api\ProductController;
use App\Http\Controllers\Api\PromotionController;
use App\Http\Controllers\Api\ClientController;
use App\Http\Controllers\Api\SaleController;
use App\Http\Controllers\Api\PendingTicketController;
use App\Http\Controllers\Api\SettingController;

/*
|--------------------------------------------------------------------------
| API Routes - Bodegas Delicia POS
|--------------------------------------------------------------------------
*/

// Public auth route — no token needed
Route::post('auth/login', [AuthController::class, 'login']);

/*
|--------------------------------------------------------------------------
| API Routes - Bodegas Delicia POS
|--------------------------------------------------------------------------
*/

Route::apiResource('products', ProductController::class);
Route::apiResource('promotions', PromotionController::class);
Route::apiResource('clients', ClientController::class);
Route::apiResource('sales', SaleController::class);
Route::apiResource('pending-tickets', PendingTicketController::class);

Route::get('settings', [SettingController::class, 'index']);
Route::post('settings', [SettingController::class, 'update']);

// Cash Sessions Turnos routes
Route::get('cash-sessions/active', [CashSessionController::class, 'active']);
Route::post('cash-sessions/open', [CashSessionController::class, 'open']);
Route::post('cash-sessions/close', [CashSessionController::class, 'close']);
