<?php

require_once __DIR__ . '/vendor/autoload.php';

CModule::AddAutoloadClasses(
    'excelanalog',
    [
        'ExcelAnalog\CExcelTableProperty' => 'lib/CExcelTableProperty.php',
    ]
);