const roundDisplay = document.getElementById("round-display");
const nextRoundButton = document.getElementById("next-round-button");
const resetRoundButton = document.getElementById("reset-round-button");

let round = 1;

nextRoundButton.addEventListener("click", () => {
    round = round + 1;
    roundDisplay.textContent = "Round: " + round;
});

resetRoundButton.addEventListener("click", () => {
    round = 1;
    roundDisplay.textContent = "Round: " + round;
});