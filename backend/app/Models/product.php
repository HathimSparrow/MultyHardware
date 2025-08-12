<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Product extends Model
{
    protected $fillable = [
    'title',
    'images',
    'stock',
    'in_stock',
    'price',
    'choices',
    'description',
    'category_id', // ✅ required
];


    protected $casts = [
        'images' => 'array',
        'choices' => 'array',
        'in_stock' => 'boolean',
        'active' => 'boolean',
    ];

    public function category()
    {
        return $this->belongsTo(Category::class);
    }
}
