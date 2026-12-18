"use strict";

function display_weaknesses(token) {
    let weaknessString = "";
    let weaknessList = null;
    let extraWeaknesses = null;
    let trueExtraWeaknesses = [];
    try {
        if (typeof (token) == "string") {
            token = MapTool.tokens.getTokenByID(token);
        }

        weaknessList = JSON.parse(token.getProperty("weaknesses"));

        extraWeaknesses = calculate_bonus(token, "Weakness", false).otherEffects.additionalWeakness;

        for (var w in extraWeaknesses) {
            var tW = extraWeaknesses[w];
            if (typeof (tW.type) != "string") {
                for (var t in tW.type) {
                    trueExtraWeaknesses.push({ "type": tW.type[t], "value": tW.value });
                }
            } else {
                trueExtraWeaknesses.push(tW);
            }
        }

        for (var w in weaknessList) {
            weaknessString += ", " + capitalise(weaknessList[w].type.replaceAll("-", " ")) + " " + String(weaknessList[w].value)
        }

        for (var w in trueExtraWeaknesses) {
            weaknessString += ", " + capitalise(trueExtraWeaknesses[w].type.replaceAll("-", " ")) + " " + String(trueExtraWeaknesses[w].value)
        }

        if (weaknessString.length > 0) {
            weaknessString = weaknessString.substring(2);
        }

        return weaknessString;
    } catch (e) {
        if (String(e).startsWith("Error: PZ2E")) {
            throw e;
        }
        MapTool.chat.broadcast("Error in display_weaknesses");
        MapTool.chat.broadcast("token: " + String(token));
        MapTool.chat.broadcast("weaknessList: " + JSON.stringify(weaknessList));
        MapTool.chat.broadcast("extraWeaknesses: " + JSON.stringify(extraWeaknesses));
        MapTool.chat.broadcast("trueExtraWeaknesses: " + JSON.stringify(trueExtraWeaknesses));
        MapTool.chat.broadcast("" + e + "\n" + e.stack);
        throw new Error("PZ2E: Error in display_weaknesses");
    }
}

MTScript.registerMacro("ca.pz2e.display_weaknesses", display_weaknesses);