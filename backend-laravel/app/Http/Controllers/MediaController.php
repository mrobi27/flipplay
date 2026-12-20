<?php

namespace App\Http\Controllers;

use App\Models\Media;
use App\Models\User;
use App\Http\Requests\StoreMediaRequest;
use App\Http\Requests\UpdateMediaRequest;
use App\Http\Resources\MediaResource;
use App\Http\Resources\UserResource;
use Illuminate\Support\Facades\Storage;

class MediaController extends Controller
{
    public function index()
    {
        $query = Media::query();
        if (request()->filled('search')) {
            $query->where('title', 'like', '%' . request('search') . '%');
        }
        $media = $query->get();

        return response()->json([
            'message' => 'Daftar media berhasil ditampilkan.',
            'data' => MediaResource::collection($media)
        ], 200);
    }

    public function store(StoreMediaRequest $request)
    {
        $data = $request->validated();

        if ($request->hasFile('thumbnail')) {
            $data['thumbnail'] = $request->file('thumbnail')
                ->store('thumbnails', 'public');
        }

        /** @var User $creator */
        $creator = auth()->guard('api')->user();

        $media = $creator->createdMedia()->create($data);
        $media->load('users');

        return response()->json([
            'message' => 'Media berhasil ditambahkan.',
            'data' => new MediaResource($media)
        ], 201);
    }

    public function show(string $id)
    {
        $media = Media::with('users')->find($id);
        if (!$media) {
            return response()->json([
                'message' => 'Media tidak ditemukan.'
            ], 404);
        }

        return response()->json([
            'message' => 'Detail media berhasil ditampilkan.',
            'data' => new MediaResource($media)
        ], 200);
    }

    public function update(UpdateMediaRequest $request, string $id)
    {
        /** @var User $creator */
        $creator = auth()->guard('api')->user();
        $media = $creator->createdMedia()->find($id);
        if (!$media) {
            return response()->json([
                'message' => 'Media tidak ditemukan.'
            ], 404);
        }

        $data = $request->validated();

        if ($request->hasFile('thumbnail')) {
            if ($media->thumbnail) {
                Storage::disk('public')->delete($media->thumbnail);
            }

            $data['thumbnail'] = $request->file('thumbnail')
                ->store('thumbnails', 'public');
        }

        $media->update($data);
        $media->load('users');

        return response()->json([
            'message' => 'Media berhasil diperbarui.',
            'data' => new MediaResource($media)
        ], 200);
    }

    public function destroy(string $id)
    {
        /** @var User $creator */
        $creator = auth()->guard('api')->user();
        $media = $creator->createdMedia()->find($id);
        if (!$media) {
            return response()->json([
                'message' => 'Media tidak ditemukan.'
            ], 404);
        }

        if ($media->thumbnail) {
            Storage::disk('public')->delete($media->thumbnail);
        }

        $media->delete();

        return response()->json([
            'message' => 'Media berhasil dihapus.'
        ], 200);
    }

    public function addToCollection(string $user, string $medium)
    {
        $userData = User::find($user);
        if (!$userData) {
            return response()->json([
                'message' => 'User tidak ditemukan.'
            ], 404);
        }

        $authenticatedUser = auth()->guard('api')->user();
        if ($authenticatedUser->id != $userData->id) {
            return response()->json([
                'message' => 'Anda tidak memiliki akses ke koleksi pengguna lain.'
            ], 403);
        }

        $media = Media::find($medium);
        if (!$media) {
            return response()->json([
                'message' => 'Media tidak ditemukan.'
            ], 404);
        }

        if ($userData->media()->where('media.id', $medium)->exists()) {
            return response()->json([
                'message' => 'Media sudah ada dalam koleksi pengguna.'
            ], 422);
        }

        $userData->media()->attach($medium);

        return response()->json([
            'message' => 'Media berhasil ditambahkan ke koleksi pengguna.'
        ], 200);
    }

    public function removeFromCollection(string $user, string $medium)
    {
        $userData = User::find($user);
        if (!$userData) {
            return response()->json([
                'message' => 'User tidak ditemukan.'
            ], 404);
        }

        $authenticatedUser = auth()->guard('api')->user();
        if ($authenticatedUser->id != $userData->id) {
            return response()->json([
                'message' => 'Anda tidak memiliki akses ke koleksi pengguna lain.'
            ], 403);
        }

        $media = Media::find($medium);
        if (!$media) {
            return response()->json([
                'message' => 'Media tidak ditemukan.'
            ], 404);
        }

        $removed = $userData->media()->detach($medium);
        if (!$removed) {
            return response()->json([
                'message' => 'Media tidak ditemukan dalam koleksi pengguna.'
            ], 404);
        }

        return response()->json([
            'message' => 'Media berhasil dihapus dari koleksi pengguna.'
        ], 200);
    }

    public function userCollection(string $user)
    {
        $userData = User::with('media')->find($user);
        if (!$userData) {
            return response()->json([
                'message' => 'User tidak ditemukan.'
            ], 404);
        }

        $authenticatedUser = auth()->guard('api')->user();
        if ($authenticatedUser->id != $userData->id) {
            return response()->json([
                'message' => 'Anda tidak memiliki akses ke koleksi pengguna lain.'
            ], 403);
        }

        return response()->json([
            'message' => 'Koleksi media pengguna berhasil ditampilkan.',
            'data' => new UserResource($userData)
        ], 200);
    }

    public function myMedia()
    {
        /** @var User $creator */
        $creator = auth()->guard('api')->user();

        $media = $creator->createdMedia()->with('users')->get();

        return response()->json([
            'message' => 'Daftar media Creator berhasil ditampilkan.',
            'data' => MediaResource::collection($media)
        ], 200);
    }
}
