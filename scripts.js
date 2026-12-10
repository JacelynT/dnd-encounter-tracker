const roundDisplay = document.getElementById("round-display");
const nextTurnButton = document.getElementById("next-turn-button");
const resetRoundButton = document.getElementById("reset-round-button");
const combatantForm = document.getElementById("combatant-form");
const combatantNameInput = document.getElementById("combatant-name");
const combatantInitiativeInput = document.getElementById("combatant-initiative");
const combatantList = document.getElementById("combatant-list");

const combatants = [];
let nextCombatantId = 1;

let round = 1;
let currentTurnIndex = 0;
let encounterStarted = false;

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
});

resetRoundButton.addEventListener("click", () => {
    round = 1;
    currentTurnIndex = 0;
    encounterStarted = false;
    
    roundDisplay.textContent = "Round: " + round;
    renderCombatants();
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

    combatantForm.reset();
    combatantNameInput.focus();
});

function renderCombatants() {
    combatantList.replaceChildren();
    for (const [index, combatant] of combatants.entries()) {
        const listItem = document.createElement("li");
        listItem.textContent = combatant.name + " - Initiative: " + combatant.initiative;
        if (index === currentTurnIndex) {
            listItem.textContent = "-> " + listItem.textContent;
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
}