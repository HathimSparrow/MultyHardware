<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Str;

class RegisterController extends Controller
{
    public function register(Request $request)
    {
        $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|email|unique:users,email',
            'password' => 'required|string|min:6|confirmed',
        ]);

        // Generate 6-digit random code
        $verification_code = mt_rand(100000, 999999);

        // Create user with verification code and is_verified = false
        $user = User::create([
            'name' => $request->name,
            'email' => $request->email,
            'password' => Hash::make($request->password),
            'verification_code' => $verification_code,
            'is_verified' => false,
        ]);

        // Send email with code
        Mail::raw("Your verification code is: $verification_code", function ($message) use ($user) {
            $message->to($user->email)
                ->subject('Email Verification Code');
        });

        return response()->json([
            'message' => 'User registered. Please check your email for verification code.',
            'user_id' => $user->id,
        ]);
    }

    public function verifyCode(Request $request)
    {
        $request->validate([
            'user_id' => 'required|exists:users,id',
            'verification_code' => 'required|string|size:6',
        ]);

        $user = User::find($request->user_id);

        if ($user->verification_code === $request->verification_code) {
            $user->is_verified = true;
            $user->verification_code = null;
            $user->email_verified_at = now();
            $user->save();

            return response()->json(['message' => 'Email verified successfully.']);
        }

        return response()->json(['message' => 'Invalid verification code.'], 422);
    }
}
