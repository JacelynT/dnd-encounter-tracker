const roundDisplay = document.getElementById("round-display");
const nextTurnButton = document.getElementById("next-turn-button");
const resetRoundButton = document.getElementById("reset-round-button");
const combatantForm = document.getElementById("combatant-form");
const combatantNameInput = document.getElementById("combatant-name");
const combatantInitiativeInput = document.getElementById("combatant-initiative");
const combatantList = document.getElementById("combatant-list");

const combatants = [];

let round = 1;
let currentTurnIndex = 0;

nextTurnButton.addEventListener("click", () => {
    if (combatants.length === 0) {
        return;
    }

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

    const combatant = {
        name: name,
        initiative: initiative
    };

    combatants.push(combatant);
    combatants.sort((a, b) => b.initiative - a.initiative);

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
        
        combatantList.appendChild(listItem);
    }
}