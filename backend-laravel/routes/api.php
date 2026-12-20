<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\MediaController;
use App\Http\Controllers\AuthController;

Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login']);

Route::get('/media', [MediaController::class, 'index']);
Route::get('/media/{medium}', [MediaController::class, 'show']);

Route::middleware('jwt.auth')->group(function () {
    Route::get('/me', function () {
        return response()->json([
            'user' => auth()->guard('api')->user(),
        ]);
    });

    Route::post('/logout', [AuthController::class, 'logout']);

    Route::middleware('creator')->group(function () {
        Route::post('/media', [MediaController::class, 'store']);
        Route::put('/media/{medium}', [MediaController::class, 'update']);
        Route::patch('/media/{medium}', [MediaController::class, 'update']);
        Route::delete('/media/{medium}', [MediaController::class, 'destroy']);
        Route::get('/creator/media', [MediaController::class, 'myMedia']);
    });

    Route::post(
        '/users/{user}/media/{medium}',
        [MediaController::class, 'addToCollection']
    );

    Route::delete(
        '/users/{user}/media/{medium}',
        [MediaController::class, 'removeFromCollection']
    );

    Route::get(
        '/users/{user}/collection',
        [MediaController::class, 'userCollection']
    );
});
