sap.ui.define([
    "sap/ui/core/mvc/Controller"
], (Controller) => {
    "use strict";

    return Controller.extend("positivepayrpt.controller.View1", {
        onInit() {
            var oModel = this.getOwnerComponent().getModel();
            oModel.setSizeLimit(10000); // load up to 10,000 records at once
        },
        onExportSelectedRows: function () {
            var oSmartTable = this.byId("SmartTable");
            var oTable = oSmartTable.getTable();
            var aSelectedIndices = oTable.getSelectedIndices();
            if (!aSelectedIndices.length) {
                sap.m.MessageToast.show("Please select rows to export.");
                return;
            }
            var aVisibleColumns = oTable.getColumns().filter(function (oCol) {
                if (!oCol.getVisible()) return false;
                var oTemplate = oCol.getTemplate();
                var sPath = "";
                if (oTemplate && oTemplate.getBindingInfo) {
                    var oBinding = oTemplate.getBindingInfo("text") || oTemplate.getBindingInfo("value");
                    if (oBinding && oBinding.parts && oBinding.parts[0]) {
                        sPath = oBinding.parts[0].path;
                    }
                }
                // 👇 Skip the PaymentCurrency field
                if (sPath === "PaymentCurrency") return false;
                return true;
            });
            var aData = [];
            aSelectedIndices.forEach(function (iIndex) {
                var oContext = oTable.getContextByIndex(iIndex);
                if (!oContext) return;

                var oRowObject = oContext.getObject();
                var aRowData = [];

                aVisibleColumns.forEach(function (oCol) {
                    var oTemplate = oCol.getTemplate();
                    var sPath = "";

                    if (oTemplate && oTemplate.getBindingInfo) {
                        var oBinding = oTemplate.getBindingInfo("text") || oTemplate.getBindingInfo("value");
                        if (oBinding && oBinding.parts && oBinding.parts[0]) {
                            sPath = oBinding.parts[0].path;
                        }
                    }

                    var value = sPath ? oRowObject[sPath] : "";
                    if (value === null || value === undefined) value = "";

                    // ✅ Format date fields to MM/DD/YYYY
                    // if (value instanceof Date) {
                    //     var oDateFormat = sap.ui.core.format.DateFormat.getDateInstance({ pattern: "MMddyy" });
                    //     value = oDateFormat.format(value);
                    // } 
                    if (value instanceof Date) {
                        var oLocalDate = new Date(
                            value.getFullYear(),
                            value.getMonth(),
                            value.getDate()
                        );
                        var oDateFormat = sap.ui.core.format.DateFormat.getDateInstance({
                            pattern: "MMddyy"
                        });
                        value = oDateFormat.format(oLocalDate);
                    }
                    else if (typeof value === "string" && /^\d{4}-\d{2}-\d{2}/.test(value)) {
                        // handle ISO date string (e.g., "2025-11-11T00:00:00Z")

                        // var oParsedDate = new Date(value);
                        var aDateParts = value.split("T")[0].split("-"); // YYYY-MM-DD
                        var oParsedDate = new Date(
                            Number(aDateParts[0]),
                            Number(aDateParts[1]) - 1,
                            Number(aDateParts[2])
                        );
                        if (!isNaN(oParsedDate)) {
                            var oDateFormat = sap.ui.core.format.DateFormat.getDateInstance({ 
                                pattern: "MM/dd/yyyy" });
                            value = oDateFormat.format(oParsedDate);
                        }
                    }

                    // Escape quotes for CSV safety
                    value = String(value).replace(/"/g, '""');
                    aRowData.push('"' + value + '"');
                });

                aData.push(aRowData.join(","));
            });

            var sContent = aData.join("\n");

            var blob = new Blob([sContent], { type: "text/plain;charset=utf-8" });
            var sFileName = "SelectedRecords_" + new Date().toISOString().slice(0, 19).
            replace(/[:T]/g, "") + ".txt";

            var oLink = document.createElement("a");
            oLink.href = URL.createObjectURL(blob);
            oLink.download = sFileName;
            oLink.click();
            URL.revokeObjectURL(oLink.href);

            sap.m.MessageToast.show(aSelectedIndices.length + " rows exported successfully.");
        }

    });
});