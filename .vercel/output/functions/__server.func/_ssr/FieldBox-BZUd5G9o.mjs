import { __toESM } from "../_runtime.mjs";
import { require_jsx_runtime, require_react } from "../_libs/react.mjs";
import { compressImageFile, formatCopMiles } from "./finca-CuCVpoXj.mjs";
import { Camera } from "../_libs/lucide-react4.mjs";
import { X } from "../_libs/lucide-react8.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/FieldBox-BZUd5G9o.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function FieldBox({ label, required, children, className = "" }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: `space-y-1.5 ${className}`,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
			className: "block text-xs font-semibold tracking-wide text-foreground/90",
			children: [label, required && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "ml-1 text-destructive",
				children: "*"
			})]
		}), children]
	});
}
function CopPriceField({ label, value, onChangeValue, required, className = "" }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FieldBox, {
		label,
		required,
		className,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "relative flex items-center",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "pointer-events-none absolute left-3 text-sm font-semibold text-muted-foreground",
					children: "$"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					type: "text",
					inputMode: "numeric",
					required,
					value,
					onChange: (e) => onChangeValue(formatCopMiles(e.target.value)),
					placeholder: "0",
					className: "w-full rounded-lg border border-input bg-background py-2.5 pr-12 pl-7 text-sm font-medium tabular-nums"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "pointer-events-none absolute right-3 text-xs font-medium text-muted-foreground",
					children: "COP"
				})
			]
		})
	});
}
function PhotoCaptureField({ label = "Foto (cámara o archivo)", value, onChangePhoto, className = "" }) {
	const [loadingPhoto, setLoadingPhoto] = (0, import_react.useState)(false);
	async function handleFile(e) {
		const file = e.target.files?.[0];
		if (!file) return;
		setLoadingPhoto(true);
		try {
			onChangePhoto(await compressImageFile(file));
		} finally {
			setLoadingPhoto(false);
			e.target.value = "";
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(FieldBox, {
		label,
		className,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex flex-wrap items-center gap-2",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
				className: "finca-surface inline-flex cursor-pointer items-center gap-2 rounded-lg border border-border bg-muted/60 px-3 py-2 text-xs font-medium hover:bg-muted",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Camera, { className: "h-4 w-4 text-primary" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: loadingPhoto ? "Procesando foto..." : "Tomar / subir foto" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						type: "file",
						accept: "image/*",
						capture: "environment",
						onChange: handleFile,
						className: "hidden"
					})
				]
			}), value && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				onClick: () => onChangePhoto(null),
				className: "inline-flex items-center gap-1 rounded-lg border border-destructive/30 bg-destructive/10 px-2.5 py-2 text-xs font-medium text-destructive",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "h-3.5 w-3.5" }), " Quitar foto"]
			})]
		}), value && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "mt-2 overflow-hidden rounded-lg border border-border bg-muted/30 p-1.5",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
				src: value,
				alt: "Vista previa",
				className: "h-28 w-full rounded object-cover"
			})
		})]
	});
}
//#endregion
export { CopPriceField, FieldBox, PhotoCaptureField };
