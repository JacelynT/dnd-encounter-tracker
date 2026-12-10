const roundDisplay = document.getElementById("round-display");
const nextRoundButton = document.getElementById("next-round-button");
const resetRoundButton = document.getElementById("reset-round-button");
const combatantForm = document.getElementById("combatant-form");
const combatantNameInput = document.getElementById("combatant-name");
const combatantInitiativeInput = document.getElementById("combatant-initiative");
const combatantList = document.getElementById("combatant-list");

const combatants = [];

let round = 1;

nextRoundButton.addEventListener("click", () => {
    round = round + 1;
    roundDisplay.textContent = "Round: " + round;
});

resetRoundButton.addEventListener("click", () => {
    round = 1;
    roundDisplay.textContent = "Round: " + round;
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
    for (const combatant of combatants) {
        const listItem = document.createElement("li");
        listItem.textContent = combatant.name + " - Initiative: " + combatant.initiative;
        
        combatantList.appendChild(listItem);
    }
}