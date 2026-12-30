<?php

namespace Pterodactyl\Http\Controllers\Admin;

use Illuminate\View\View;
use Illuminate\Http\JsonResponse;
use Pterodactyl\Services\Admin\OverviewService;
use Pterodactyl\Http\Controllers\Controller;

class BaseController extends Controller
{
    /**
     * BaseController constructor.
     */
    public function __construct(private OverviewService $overview)
    {
    }

    /**
     * Return the admin index view.
     */
    public function index(): View
    {
        return view('admin.index');
    }

    /**
     * Return the live panel overview snapshot as JSON.
     */
    public function status(): JsonResponse
    {
        return response()->json($this->overview->snapshot())
            ->header('Cache-Control', 'no-store, max-age=0');
    }
}
