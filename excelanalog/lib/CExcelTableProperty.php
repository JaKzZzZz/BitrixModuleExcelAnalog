<?php
namespace ExcelAnalog;

use Bitrix\Main\Localization\Loc;

Loc::loadMessages(__FILE__);

class CExcelTableProperty
{
	public const DEFAULT_ROWS = 4;
	public const DEFAULT_COLUMNS = 4;
	public const MAX_ROWS = 50;
	public const MAX_COLUMNS = 50;

	public static function getUserTypeDescription()
	{
		return [
			"PROPERTY_TYPE" => "S",
			"USER_TYPE" => "excel_table",
			"DESCRIPTION" => Loc::getMessage("EXCEL_TABLE_PROPERTY_NAME"),

			"GetPropertyFieldHtml" => [__CLASS__, "getPropertyFieldHtml"],
			"GetPublicViewHTML" => [__CLASS__, "getPublicViewHTML"],
			"ConvertToDB" => [__CLASS__, "ConvertToDB"],
			"ConvertFromDB" => [__CLASS__, "ConvertFromDB"],
		];
	}

	/**
	 * @param array $arProperty
	 * @param array $value
	 *
	 * @return string
	 */
	public static function getPublicViewHTML(array $arProperty, array $value)
	{
		if (!isset($value["VALUE"]) || $value["VALUE"] === '' || $value["VALUE"] === null)
		{
			return '';
		}

		$data = json_decode((string)$value["VALUE"], true);
		if (!is_array($data))
		{
			return htmlspecialcharsbx((string)$value["VALUE"]);
		}

		$rows = max(0, (int)($data["rows"] ?? 0));
		$columns = max(0, (int)($data["columns"] ?? 0));
		$cells = (isset($data["cells"]) && is_array($data["cells"])) ? $data["cells"] : [];

		if ($rows < 1 || $columns < 1)
		{
			return '';
		}

		$html = '<table class="excel-table-public" border="1" cellpadding="4" cellspacing="0">';

		for ($row = 1; $row <= $rows; $row++)
		{
			$html .= '<tr>';
			for ($col = 1; $col <= $columns; $col++)
			{
				$key = $row . '-' . $col;
				$cellValue = isset($cells[$key]) ? htmlspecialcharsbx((string)$cells[$key]) : '';
				$html .= '<td>' . $cellValue . '</td>';
			}
			$html .= '</tr>';
		}

		$html .= '</table>';

		return $html;
	}

	/**
	 * @param array $arProperty
	 * @param array $value
	 * @param array $strHTMLControlName
	 *
	 * @return string
	 */
	public static function getPropertyFieldHtml(
		array $arProperty,
		array $value,
		array $strHTMLControlName
	): string {

		\Bitrix\Main\UI\Extension::load('jakzz.excelanalog');

		$uid = 'et_' . substr(md5((string)$strHTMLControlName["VALUE"]), 0, 12);
		$savedValue = htmlspecialcharsbx((string)($value["VALUE"] ?? ''));
		$clearLabel = htmlspecialcharsbx(
			(string)(Loc::getMessage("EXCEL_TABLE_CLEAR_BUTTON") ?: "Очистить таблицу")
		);
		$clearConfirm = htmlspecialcharsbx(
			(string)(Loc::getMessage("EXCEL_TABLE_CLEAR_CONFIRM") ?: "Очистить все данные таблицы?")
		);

		return '
			<div
				class="excel-table-wrapper"
				data-excel-table="Y"
				data-excel-uid="' . htmlspecialcharsbx($uid) . '"
				data-excel-clear-confirm="' . $clearConfirm . '"
			>
				<table class="excel-spreadsheet" id="spreadsheet-' . htmlspecialcharsbx($uid) . '">
					<tbody class="excel-table-body" id="table-body-' . htmlspecialcharsbx($uid) . '"></tbody>
				</table>

				<input
					type="button"
					class="excel-clear-button"
					id="clear-button-' . htmlspecialcharsbx($uid) . '"
					value="' . $clearLabel . '"
				>

				<div class="excel-resize-preview" id="resize-preview-' . htmlspecialcharsbx($uid) . '"></div>

				<input
					type="hidden"
					class="excel-table-value"
					id="excel-table-value-' . htmlspecialcharsbx($uid) . '"
					name="' . htmlspecialcharsbx((string)$strHTMLControlName["VALUE"]) . '"
					value="' . $savedValue . '"
				>
			</div>
		';
	}

	public static function ConvertToDB($arProperty, $value)
	{
		if (!isset($value["VALUE"]) || $value["VALUE"] === '' || $value["VALUE"] === null)
		{
			return ["VALUE" => ""];
		}

		$raw = is_array($value["VALUE"]) ? '' : (string)$value["VALUE"];
		$data = json_decode($raw, true);

		if (!is_array($data))
		{
			return ["VALUE" => ""];
		}

		$normalized = self::normalizeTableData($data);

		return [
			"VALUE" => json_encode($normalized, JSON_UNESCAPED_UNICODE),
		];
	}

	public static function ConvertFromDB($arProperty, $value)
	{
		return $value;
	}

	/**
	 * @param array $data
	 *
	 * @return array{rows:int,columns:int,cells:array<string,string>}
	 */
	protected static function normalizeTableData(array $data): array
	{
		$rows = (int)($data["rows"] ?? self::DEFAULT_ROWS);
		$columns = (int)($data["columns"] ?? self::DEFAULT_COLUMNS);

		$rows = max(1, min(self::MAX_ROWS, $rows));
		$columns = max(1, min(self::MAX_COLUMNS, $columns));

		$cells = [];
		if (isset($data["cells"]) && is_array($data["cells"]) && !self::isListArray($data["cells"]))
		{
			foreach ($data["cells"] as $key => $cellValue)
			{
				if (!is_string($key) && !is_int($key))
				{
					continue;
				}

				$key = (string)$key;
				if (!preg_match('/^(\d+)-(\d+)$/', $key, $matches))
				{
					continue;
				}

				$row = (int)$matches[1];
				$col = (int)$matches[2];

				if ($row < 1 || $row > $rows || $col < 1 || $col > $columns)
				{
					continue;
				}

				$text = is_scalar($cellValue) ? trim((string)$cellValue) : '';
				if ($text === '')
				{
					continue;
				}

				$cells[$key] = $text;
			}
		}

		return [
			"rows" => $rows,
			"columns" => $columns,
			"cells" => $cells,
		];
	}

	/**
	 * @param array $array
	 *
	 * @return bool
	 */
	protected static function isListArray(array $array): bool
	{
		if ($array === [])
		{
			return false;
		}

		return array_keys($array) === range(0, count($array) - 1);
	}
}
