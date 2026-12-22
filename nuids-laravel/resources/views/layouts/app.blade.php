<!doctype html>
<html lang="id">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>@yield('title') | Nuids</title>
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;600;700&display=swap">
  @viteReactRefresh
  @vite(['resources/css/app.css', 'resources/js/app.jsx'])
</head>
<body>
  <header class="appbar">
    <img src="{{ asset('images/logo.png') }}" alt="" height="36"> <b>Nuids</b>
    <nav aria-label="Peran (khusus demo)">
      @foreach (['kader/reminder' => 'Kader', 'orang-tua/notifikasi' => 'Orang tua', 'konsulen/telaah' => 'Konsulen'] as $url => $label)
        <a href="{{ url($url) }}" @class(['chip', 'on' => request()->is($url)])>{{ $label }}</a>
      @endforeach
    </nav>
  </header>
  @yield('content')
</body>
</html>
