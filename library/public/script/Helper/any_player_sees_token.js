"use strict";

function any_player_sees_token(tokenID){
    if (typeof (tokenID) != "string") {
        tokenID = tokenID.getId();
    }
    MTScript.evalMacro("[h: playerList = player.getConnectedPlayers()]");
    let playerList = JSON.parse(MTScript.getVariable("playerList"));
    for (var p in playerList){
        if (playerList[p].role != "GM" && player_sees_token(playerList[p].name, tokenID)){
            return true;
        }
    }

    return false;
}