<?php

return [

    /*
    |--------------------------------------------------------------------------
    | Default Hash Driver
    |--------------------------------------------------------------------------
    */
    'driver' => 'bcrypt',

    /*
    |--------------------------------------------------------------------------
    | Bcrypt Options
    |--------------------------------------------------------------------------
    | Reduced rounds for local POS performance. Default is 12, 8 is safe
    | enough for an internal network system and ~8x faster to compute.
    */
    'bcrypt' => [
        'rounds' => env('BCRYPT_ROUNDS', 8),
    ],

    'argon' => [
        'memory' => 65536,
        'threads' => 1,
        'time' => 4,
    ],

];
