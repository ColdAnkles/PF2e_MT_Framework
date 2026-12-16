"use strict";

function build_item_list(itemType, sortKey, sortDir, searchKey = "", relatedTokenID = null) {

    let themeData = JSON.parse(read_data("pz2e_themes"))[read_data("selectedTheme")];
    let returnHTML = "<link rel='stylesheet' type='text/css' href='lib://ca.pz2e/css/" + themeData.css + "'/><body class='compendium_body'><h1 class='feel-title'>" + capitalise(itemType) + "</h1>";
    let itemList = null;

    try {
        itemList = JSON.parse(read_data("pz2e_" + itemType));
    } catch (e) {
		if (String(e).startsWith("Error: PZ2E")) {
			throw e;
		}
        MapTool.chat.broadcast("Error in build_item_list during read_item_list");
        MapTool.chat.broadcast("itemType: " + itemType);
        MapTool.chat.broadcast("itemList_raw: " + read_data("pz2e_" + itemType));
        MapTool.chat.broadcast("" + e + "\n" + e.stack);
		throw new Error("PZ2E: Error in build_item_list during read_item_list");
    }
    let enabledSources = null;

    try {
        enabledSources = JSON.parse(read_data("pz2e_enabledSources"));
    } catch (e) {
		if (String(e).startsWith("Error: PZ2E")) {
			throw e;
		}
        MapTool.chat.broadcast("Error in build_item_list during read_enabled_sources");
        MapTool.chat.broadcast("enabledSources_raw: " + read_data("pz2e_enabledSources"));
        MapTool.chat.broadcast("" + e + "\n" + e.stack);
		throw new Error("PZ2E: Error in build_item_list during read_enabled_sources");
    }

    let itemSorted = [];
    for (var s in itemList) {
        itemList[s].key = s;
        itemSorted.push(itemList[s]);
    }
    itemSorted.sort(sort_by(sortKey, sortDir == "d", (a) => ((typeof (a) == "string") ? a.toUpperCase() : a)));

    returnHTML += "<script src='lib://ca.pz2e/html/filterTable.js'></script> <form action='macro://Compendium_Window@Lib:ca.pz2e/self/impersonated?'>\
    <div><input name='searchKey' id='filterText' placeholder='Search' value='"+ searchKey + "' style='font-family:Arial;'></input>";

    if (itemType != "action") {
        returnHTML += "<input name='minLevel' id='minLevel' placeholder='Minimum Level' value='' style='font-family:Arial;'></input>\
        <input name='maxLevel' id='maxLevel' placeholder='Maximum Level' value='' style='font-family:Arial;'></input>";
    }

    returnHTML += "<input id='filterButton' type='button' value='Filter' onclick='filterTable();'  style='font-family:Arial;'/>\
    <input type='hidden' name='window' value='"+ itemType + "'></input>\
    <input type='hidden' name='sort' value='"+ sortKey + "'></input>\
    <input type='hidden' name='dir' value='"+ sortDir + "'></input>";

    let foundryData = null;
    let relatedToken = null;
    try {
        if (relatedTokenID != null) {
            relatedToken = MapTool.tokens.getTokenByID(relatedTokenID);
            if (relatedToken.isPC() && !(relatedToken.getName().includes("Lib:"))) {
                relatedToken = MapTool.tokens.getTokenByID(relatedToken.getProperty("myID"));
            }
            returnHTML += "<input type='hidden' name='tokenID' value='" + relatedTokenID + "'></input>";
            foundryData = JSON.parse(relatedToken.getProperty("foundryActor"));
            if (!("extraMacros" in foundryData)) {
                foundryData.extraMacros = [];
            }
        }
    } catch (e) {
		if (String(e).startsWith("Error: PZ2E")) {
			throw e;
		}
        MapTool.chat.broadcast("Error in build_item_list during get relatedTokenID");
        MapTool.chat.broadcast("relatedTokenID: " + relatedTokenID);
        MapTool.chat.broadcast("relatedToken: " + String(relatedToken));
        if (relatedToken != null){
            MapTool.chat.broadcast("relatedToken.getName(): " + String(relatedToken.getName()));
        }
        MapTool.chat.broadcast("" + e + "\n" + e.stack);
		throw new Error("PZ2E: Error in build_item_list during get relatedTokenID");
    }
    returnHTML += "</div></form>";

    returnHTML += "<table id='filterTable'><tr><th>" + create_macroLink("Name", "Compendium_Window@Lib:ca.pz2e", JSON.stringify({ "window": itemType, "sort": "name", "dir": ((sortKey == "name") ? ((sortDir == "d") ? "a" : "d") : sortDir) })) + "</th>";
    returnHTML += "<th>" + create_macroLink("Type", "Compendium_Window@Lib:ca.pz2e", JSON.stringify({ "window": itemType, "sort": "type", "dir": ((sortKey == "type") ? ((sortDir == "d") ? "a" : "d") : sortDir) })) + "</th>";
    returnHTML += "<th>" + create_macroLink("Rarity", "Compendium_Window@Lib:ca.pz2e", JSON.stringify({ "window": itemType, "sort": "rarity", "dir": ((sortKey == "rarity") ? ((sortDir == "d") ? "a" : "d") : sortDir) })) + "</th>";
    returnHTML += "<th width=10% align=center>Traits</th>";
    if (itemType == "action") {
        if (relatedTokenID != null) {
            returnHTML += "<th width=10% align=center>Add Macro</th>";
        }
    } else {
        returnHTML += "<th width=5% align=center>" + create_macroLink("Level", "Compendium_Window@Lib:ca.pz2e", JSON.stringify({ "window": itemType, "sort": "level", "dir": ((sortKey == "level") ? ((sortDir == "d") ? "a" : "d") : sortDir) })) + "</th>";
        returnHTML += "<th width=20% align=center>" + create_macroLink("Source", "Compendium_Window@Lib:ca.pz2e", JSON.stringify({ "window": itemType, "sort": "source", "dir": ((sortKey == "source") ? ((sortDir == "d") ? "a" : "d") : sortDir) })) + "</th>";
    }
    if (itemType == "hazard") {
        returnHTML += "<th>Spawn Link</th>";
    } else if (itemType == "consumable" || itemType == "weapon" || itemType == "armor" || itemType == "shield" || itemType == "item") {
        returnHTML += "<th>Spawn Item</th>";
    }

    let odd = 1;

    for (var i = 0; i < itemSorted.length; i++) {
        let thisItem = itemSorted[i];
        //MapTool.chat.broadcast(JSON.stringify(thisItem));

        if (!enabledSources.includes(thisItem.source) && thisItem.source != null) {
            continue;
        }

        if (searchKey != "") {
            var re = new RegExp(searchKey, 'gi');
            if (!(thisItem.name.match(re))) {
                continue;
            }
        }

        if (odd == 1) {
            returnHTML += "<tr class=oddRow>";
            odd = 0;
        } else {
            returnHTML += "<tr class=evenRow>";
            odd = 1;
        }

        if (itemType == "hazard") {
            returnHTML += "<td id='name'>" + create_macroLink(capitalise(thisItem.name), "Hazard_View_Frame@Lib:ca.pz2e", { "name": thisItem.key, "tokenID": "null" }) + "</td>";
        } else {
            returnHTML += "<td id='name'>" + create_macroLink(capitalise(thisItem.name), "Item_View_Frame@Lib:ca.pz2e", { "itemType": itemType, "itemName": thisItem.key }) + "</td>";
        }
        returnHTML += "<td id='type'>" + capitalise(thisItem.type) + "</td>";
        if ("rarity" in thisItem) {
            returnHTML += "<td align=center id='rarity'>" + capitalise(thisItem.rarity) + "</td>";
        } else {
            returnHTML += "<td align=center id='rarity'>Common</td>";
        }
        if ("traits" in thisItem) {
            returnHTML += "<td id='traits'>" + capitalise(thisItem.traits.join(", ")) + "</td>";
        } else {
            returnHTML += "<td id='traits'></td>";
        }
        if (itemType != "action") {
            if ("level" in thisItem) {
                returnHTML += "<td align=center id='level'>" + String(thisItem.level) + "</td>";
            } else {
                returnHTML += "<td align=center id='level'>0</td>";
            }
            returnHTML += "<td align=center id='source'>" + thisItem.source + "</td>";
        } else if (itemType == "action" && relatedTokenID != null) {
            returnHTML += "<td align=center>";
            if (foundryData.extraMacros.includes(thisItem.name)) {
                returnHTML += create_macroLink("Remove Macro", "Remove_Extra_Action_Macro@Lib:ca.pz2e", "[" + JSON.stringify({ "name": thisItem.name }) + ", " + relatedTokenID + "]");
            } else {
                returnHTML += create_macroLink("Add Macro", "Add_Extra_Action_Macro@Lib:ca.pz2e", "[" + JSON.stringify({ "name": thisItem.name, "type": "basic", "group": "Extra" }) + ", " + relatedTokenID + "]");
            }
            returnHTML += "</td>";
        }
        if (itemType == "hazard") {
            returnHTML += "<td width=0%>" + create_macroLink("Make Token", "Spawn_Hazard@Lib:ca.pz2e", thisItem.key);
        } else if (itemType == "consumable" || itemType == "weapon" || itemType == "armor" || itemType == "shield" || itemType == "item") {
            returnHTML += "<td width=0%>" + create_macroLink("Spawn Item", "Spawn_Item@Lib:ca.pz2e", thisItem.key);
        }
        returnHTML += "</tr>";
    }

    returnHTML += "</body>";

    return returnHTML;

}

MTScript.registerMacro("ca.pz2e.build_item_list", build_item_list);