<?php

use Bitrix\Main\Localization\Loc;

if (!check_bitrix_sessid())
{
	return;
}

if ($ex = $APPLICATION->GetException())
{
    CAdminMessage::ShowMessage([
        "TYPE"    => "ERROR",
        'MESSAGE' => Loc::getMessage('EXCELANALOG_MOD_UNINST_ERR'),
		'DETAILS' => $ex->GetString(),
        'HTML'    => true,
    ]);
}
else
{
    CAdminMessage::ShowNote(Loc::getMessage("EXCELANALOG_MOD_UNINST_OK"));
}
?>

<form action="<?= $APPLICATION->GetCurPage(); ?>">
    <input type="hidden" name="lang" value="<?= LANG ?>">
    <input type="submit" value="<?= Loc::getMessage("EXCELANALOG_MOD_BACK") ?>">
</form>