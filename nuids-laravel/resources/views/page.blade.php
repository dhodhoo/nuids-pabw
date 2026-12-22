@extends('layouts.app')
@section('title', $title)
@section('content')
  <div id="root" data-page="{{ $page }}"></div>
@endsection
