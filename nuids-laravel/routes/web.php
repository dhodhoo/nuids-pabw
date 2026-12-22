<?php
use Illuminate\Support\Facades\Route;

Route::redirect('/', '/kader/reminder');
foreach (['kader/reminder' => 'Reminder Kunjungan', 'orang-tua/notifikasi' => 'Notifikasi', 'konsulen/telaah' => 'Telaah Kasus'] as $path => $title) {
    Route::view("/$path", 'page', ['page' => $path, 'title' => $title]);
}
