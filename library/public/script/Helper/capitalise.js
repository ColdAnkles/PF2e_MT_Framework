"use strict";

function capitalise(aString) {
	if (aString == "" || aString == null) {
		return "";
	}
	let words = aString.split(" ");
	words = words.map((word) => {
		if (word == "") {
			return word;
		}
		return word[0].toUpperCase() + word.substring(1);
	}).join(" ");
	words = words.split("-");
	words = words.map((word) => {
		if (word == "") {
			return word;
		}
		return word[0].toUpperCase() + word.substring(1);
	}).join("-");
	return words;
}

MTScript.registerMacro("ca.pz2e.capitalise", capitalise);