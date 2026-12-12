const roundDisplay = document.getElementById("round-display");
const nextTurnButton = document.getElementById("next-turn-button");
const resetRoundButton = document.getElementById("reset-round-button");
const combatantForm = document.getElementById("combatant-form");
const combatantNameInput = document.getElementById("combatant-name");
const combatantInitiativeInput = document.getElementById("combatant-initiative");
const combatantList = document.getElementById("combatant-list");
const resetEncounterButton = document.getElementById("reset-encounter-button");
const activeCombatantName = document.getElementById("active-combatant-name");

const combatants = [];
let nextCombatantId = 1;

let round = 1;
let currentTurnIndex = 0;
let encounterStarted = false;

const STORAGE_KEY="dnd-encounter-tracker";


nextTurnButton.addEventListener("click", () => {
    if (combatants.length === 0) {
        return;
    }

    encounterStarted = true;

    currentTurnIndex += 1;

    if (currentTurnIndex >= combatants.length) {
        currentTurnIndex = 0;
        round += 1;
    }

    roundDisplay.textContent = "Round: " + round;
    renderCombatants();
    saveEncounter();
});

resetRoundButton.addEventListener("click", () => {
    round = 1;
    currentTurnIndex = 0;
    encounterStarted = false;
    
    roundDisplay.textContent = "Round: " + round;
    renderCombatants();
    saveEncounter();
});

resetEncounterButton.addEventListener("click", () => {
    const confirmed = window.confirm(
        "Clear all combatants and start a new encounter?"
    );

    if (!confirmed) {
        return;
    }

    combatants.length = 0;
    nextCombatantId = 1;
    round = 1;
    currentTurnIndex = 0;
    encounterStarted = false;

    combatantForm.reset();

    roundDisplay.textContent = "Round: " + round;
    renderCombatants();
    saveEncounter();

    combatantNameInput.focus();
});

combatantForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const name = combatantNameInput.value.trim();
    const initiative = combatantInitiativeInput.valueAsNumber;

    if (name === "") {
        combatantNameInput.focus();
        return;
    }

    const currentCombatant = combatants[currentTurnIndex];
    const currentCombatantId = currentCombatant ? currentCombatant.id : null;

    const combatant = {
        id: nextCombatantId,
        name: name,
        initiative: initiative
    };

    nextCombatantId += 1;

    combatants.push(combatant);
    combatants.sort((a, b) => b.initiative - a.initiative);

    if (encounterStarted && currentCombatantId !== null) {
        currentTurnIndex = combatants.findIndex((combatant) => combatant.id === currentCombatantId);
    } else {
        currentTurnIndex = 0;
    }

    renderCombatants();
    saveEncounter();

    combatantForm.reset();
    combatantNameInput.focus();
});

function renderCombatants() {
    if (combatants.length === 0) {
        activeCombatantName.textContent = "No combatants yet";
    } else {
        activeCombatantName.textContent = combatants[currentTurnIndex].name;
    }
    combatantList.replaceChildren();
    for (let offset = 0; offset < combatants.length; offset++) {
        const index = (currentTurnIndex + offset) % combatants.length;
        const combatant = combatants[index];
        const listItem = document.createElement("li");
        listItem.textContent = combatant.name + " - Initiative: " + combatant.initiative;
        if (index === currentTurnIndex) {
            listItem.classList.add("active-combatant");
        }
        const removeButton = document.createElement("button");
        removeButton.type = "button";
        removeButton.textContent = "Remove";

        removeButton.addEventListener("click", () => {
            removeCombatant(combatant.id);
        });

        listItem.append(removeButton);
        
        combatantList.appendChild(listItem);
    }
}

function removeCombatant(id) {
    const removeIndex = combatants.findIndex((combatant) => combatant.id === id);

    if (removeIndex === -1) {
        return;
    }

    const currentCombatantId = combatants[currentTurnIndex].id;

    combatants.splice(removeIndex, 1);

    if (combatants.length === 0) {
        currentTurnIndex = 0;
        round = 1;
        encounterStarted = false;
    } else if (!encounterStarted) {
        currentTurnIndex = 0;
    } else if (id === currentCombatantId) {
        currentTurnIndex = removeIndex;;
        if (currentTurnIndex >= combatants.length) {
            currentTurnIndex = 0;
            round += 1;
        }
    } else {
        currentTurnIndex = combatants.findIndex((combatant) => combatant.id === currentCombatantId);
    }

    roundDisplay.textContent = "Round: " + round;
    renderCombatants();
    saveEncounter();
}

function saveEncounter() {
    const encounter = {
        combatants: combatants,
        nextCombatantId: nextCombatantId,
        round: round,
        currentTurnIndex: currentTurnIndex,
        encounterStarted: encounterStarted
    };

    try {
        const savedText = JSON.stringify(encounter);
        localStorage.setItem(STORAGE_KEY, savedText);
    } catch (error) {
        console.error("Could not save the encounter:", error);
    }
}

function isValidEncounter(data) {
    if (data === null || typeof data !== "object") {
        return false;
    }

    if (!Array.isArray(data.combatants)) {
        return false;
    }

    const validCombatants = data.combatants.every((combatant) => {
        return combatant !== null
            && typeof combatant === "object"
            && Number.isInteger(combatant.id)
            && combatant.id > 0
            && typeof combatant.name === "string"
            && combatant.name.trim() !== ""
            && Number.isInteger(combatant.initiative);
    });

    if (!validCombatants) {
        return false;
    }

    const ids = data.combatants.map((combatant) => combatant.id);

    return new Set(ids).size === ids.length
        && Number.isInteger(data.nextCombatantId)
        && data.nextCombatantId > 0
        && ids.every((id) => id < data.nextCombatantId)
        && Number.isInteger(data.round)
        && data.round >= 1
        && typeof data.encounterStarted === "boolean"
        && Number.isInteger(data.currentTurnIndex)
        && data.currentTurnIndex >= 0
        && (
            data.combatants.length === 0
                ? data.currentTurnIndex === 0
                    && data.round === 1
                    && data.encounterStarted === false
                : data.currentTurnIndex < data.combatants.length
        );
}

function loadEncounter() {
    try {
        const savedText = localStorage.getItem(STORAGE_KEY);

        if (savedText === null) {
            return;
        }

        const encounter = JSON.parse(savedText);

        if (!isValidEncounter(encounter)) {
            throw new Error("Saved encounter data is invalid.");
        }

        combatants.length = 0;

        for (const combatant of encounter.combatants) {
            combatants.push(combatant);
        }

        nextCombatantId = encounter.nextCombatantId;
        round = encounter.round;
        currentTurnIndex = encounter.currentTurnIndex;
        encounterStarted = encounter.encounterStarted;
    } catch (error) {
        console.error("Could not load the encounter:", error);
    }
}

loadEncounter();
roundDisplay.textContent = "Round: " + round;
renderCombatants();