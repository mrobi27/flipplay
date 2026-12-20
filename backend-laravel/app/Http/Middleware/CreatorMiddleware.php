<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class CreatorMiddleware
{
    /**
     * Handle an incoming request.
     *
     * @param  Closure(Request): (Response)  $next
     */
    public function handle(Request $request, Closure $next): Response
    {
        $user = auth()->guard('api')->user();

        if (!$user || $user->role !== 'creator') {
            return response()->json([
                'message' => 'Akses ditolak. Khusus Creator.',
            ], 403);
        }

        return $next($request);
    }
}
