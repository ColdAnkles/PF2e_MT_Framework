"use strict";

function player_sees_token(playerName, tokenID) {
    let pcTokens = get_pc_tokens(playerName);

    MTScript.setVariable("target", tokenID);
    var targetToken = MapTool.tokens.getTokenByID(tokenID);
    var results = [];
    var testToken = null;
    try {
        for (var s in pcTokens) {
            testToken = pcTokens[s];
            if (testToken != null) {
                MTScript.setVariable("source", testToken.getId());
                MTScript.setVariable("mapRef", testToken.getMapName());
                if (targetToken.getMapName() == testToken.getMapName()) {
                    MTScript.evalMacro("[h: result = canSeeToken(target, source, mapRef)]");
                    results = JSON.parse(MTScript.getVariable("result"));
                    if (results.length > 0) {
                        return true;
                    }
                }
            }
        }
    } catch (e) {
        if (String(e).startsWith("Error: PZ2E")) {
            throw e;
        }
        MapTool.chat.broadcast("Error in player_sees_token");
        MapTool.chat.broadcast("playerName: " + String(playerName));
        MapTool.chat.broadcast("tokenID: " + String(tokenID));
        MapTool.chat.broadcast("tokenID: " + String(testToken));
        MapTool.chat.broadcast("" + e + "\n" + e.stack);
        throw new Error("PZ2E: Error in player_sees_token");
    }
    return false;
}