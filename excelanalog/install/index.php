<?php

use Bitrix\Main\Localization\Loc;

Loc::loadMessages(__FILE__);

if (class_exists("excelanalog"))
{
	return;
}

class excelanalog extends CModule
{
	var $MODULE_ID = "excelanalog";
	var $MODULE_VERSION;
	var $MODULE_VERSION_DATE;
	var $MODULE_NAME;
	var $MODULE_DESCRIPTION;
	var $MODULE_GROUP_RIGHTS = "Y";
	var $PARTNER_NAME = "jakzz";
	var $PARTNER_URI = "";

	public function __construct()
	{
		$arModuleVersion = [];

		include __DIR__ . '/version.php';

		if (is_array($arModuleVersion) && array_key_exists("VERSION", $arModuleVersion))
		{
			$this->MODULE_VERSION = $arModuleVersion["VERSION"];
			$this->MODULE_VERSION_DATE = $arModuleVersion["VERSION_DATE"];
		}

		$this->MODULE_NAME = Loc::getMessage("EXCELANALOG_MODULE_NAME");
		$this->MODULE_DESCRIPTION = Loc::getMessage("EXCELANALOG_MODULE_DESCRIPTION");
	}

	function InstallDB()
	{
		return true;
	}

	function UnInstallDB()
	{
		return true;
	}

	public function InstallFiles()
	{
		CopyDirFiles(
			__DIR__ . "/js/",
			$_SERVER["DOCUMENT_ROOT"] . "/bitrix/js/",
			true,
			true
		);

		return true;
	}

	public function UnInstallFiles()
	{
		DeleteDirFilesEx("/bitrix/js/jakzz/excelanalog");

		return true;
	}

	/**
	 * @return bool
	 */
	public function InstallEvents(): bool
	{
		RegisterModuleDependences(
			'iblock',
			'OnIBlockPropertyBuildList',
			'excelanalog',
			'\ExcelAnalog\CExcelTableProperty',
			'getUserTypeDescription'
		);

		return true;
	}

	/**
	 * @return bool
	 */
	public function UnInstallEvents(): bool
	{
		UnRegisterModuleDependences(
			'iblock',
			'OnIBlockPropertyBuildList',
			'excelanalog',
			'\ExcelAnalog\CExcelTableProperty',
			'getUserTypeDescription'
		);

		return true;
	}

	function DoInstall()
	{
		global $USER, $APPLICATION;

		if (!$USER->IsAdmin())
		{
			return false;
		}

		if (!IsModuleInstalled('iblock'))
		{
			$APPLICATION->ThrowException(Loc::getMessage('EXCELANALOG_IBLOCK_REQUIRED'));
			$APPLICATION->IncludeAdminFile(
				Loc::getMessage("EXCELANALOG_INSTALL_TITLE"),
				__DIR__ . "/step1.php"
			);

			return false;
		}

		RegisterModule($this->MODULE_ID);

		$this->InstallFiles();
		$this->InstallDB();
		$this->InstallEvents();

		$APPLICATION->IncludeAdminFile(
			Loc::getMessage("EXCELANALOG_INSTALL_TITLE"),
			__DIR__ . "/step1.php"
		);

		return true;
	}

	public function DoUninstall()
	{
		global $USER, $APPLICATION;

		if (!$USER->IsAdmin())
		{
			return;
		}

		$this->UnInstallFiles();
		$this->UnInstallDB();
		$this->UnInstallEvents();

		UnRegisterModule($this->MODULE_ID);

		$APPLICATION->IncludeAdminFile(
			Loc::getMessage("EXCELANALOG_INSTALL_TITLE"),
			__DIR__ . "/unstep1.php"
		);

		return true;
	}
}
