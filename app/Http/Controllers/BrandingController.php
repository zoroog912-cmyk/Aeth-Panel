<?php

namespace Pterodactyl\Http\Controllers;

use Illuminate\Support\Facades\Storage;
use Symfony\Component\HttpFoundation\BinaryFileResponse;

class BrandingController extends Controller
{
    /**
     * Serve an uploaded branding asset (logo, favicon or social banner) from
     * the private storage disk so no public storage symlink is required.
     */
    public function show(string $filename): BinaryFileResponse
    {
        if ($filename === '' || str_contains($filename, '..') || !preg_match('/^[A-Za-z0-9._-]+$/', $filename)) {
            abort(404);
        }

        $disk = Storage::disk('local');
        $path = 'branding/' . $filename;

        if (!$disk->exists($path)) {
            abort(404);
        }

        return response()->file($disk->path($path), [
            'Content-Type' => $disk->mimeType($path) ?: 'application/octet-stream',
            'Cache-Control' => 'public, max-age=604800, immutable',
        ]);
    }
}
