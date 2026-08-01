import { setActiveResize } from "./resizeState.js";

export function addResizeHandle(instance) {
	const existingHandle = instance.spreadsheet.querySelector(".excel-resize-handle");
	if (existingHandle) {
		existingHandle.remove();
	}

	const handle = document.createElement("div");
	handle.classList.add("excel-resize-handle");
	handle.setAttribute("contenteditable", "false");

	handle.addEventListener("mousedown", (event) => {
		event.preventDefault();

		const rect = handle.getBoundingClientRect();

		setActiveResize({
			instance,
			startX: rect.left,
			startY: rect.top,
			startRows: instance.state.rows,
			startColumns: instance.state.columns,
			addRows: 0,
			addColumns: 0,
		});

		instance.preview.style.display = "block";
	});

	instance.spreadsheet.appendChild(handle);
}
