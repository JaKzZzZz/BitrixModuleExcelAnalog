<?php
if (!defined('B_PROLOG_INCLUDED') || B_PROLOG_INCLUDED !== true)
{
	die();
}

return [
	'css' => 'dist/excelanalog.bundle.css',
	'js' => 'dist/excelanalog.bundle.js',
	'rel' => [
		'main.polyfill.core',
	],
	'skip_core' => true,
];
