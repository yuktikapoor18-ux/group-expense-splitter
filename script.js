// ==========================================
// SPLITLY - GROUP EXPENSE SPLITTER
// Fully local project - NO API REQUIRED
// ==========================================


// ------------------------------------------
// DATA
// ------------------------------------------

let members =
    JSON.parse(localStorage.getItem("splitlyMembers")) || [];

let expenses =
    JSON.parse(localStorage.getItem("splitlyExpenses")) || [];


// ------------------------------------------
// DOM ELEMENTS
// ------------------------------------------

const memberInput =
    document.getElementById("memberInput");

const addMemberBtn =
    document.getElementById("addMemberBtn");

const membersList =
    document.getElementById("membersList");

const memberBadge =
    document.getElementById("memberBadge");

const paidBy =
    document.getElementById("paidBy");

const participantsList =
    document.getElementById("participantsList");

const selectAllBtn =
    document.getElementById("selectAllBtn");

const expenseForm =
    document.getElementById("expenseForm");

const expenseTitle =
    document.getElementById("expenseTitle");

const expenseAmount =
    document.getElementById("expenseAmount");

const expenseCategory =
    document.getElementById("expenseCategory");

const customAmounts =
    document.getElementById("customAmounts");

const formMessage =
    document.getElementById("formMessage");

const balancesList =
    document.getElementById("balancesList");

const settlementsList =
    document.getElementById("settlementsList");

const expenseHistory =
    document.getElementById("expenseHistory");

const expenseSearch =
    document.getElementById("expenseSearch");

const historyFilter =
    document.getElementById("historyFilter");

const historySort =
    document.getElementById("historySort");

const resetBtn =
    document.getElementById("resetBtn");

const totalSpent =
    document.getElementById("totalSpent");

const memberCount =
    document.getElementById("memberCount");

const expenseCount =
    document.getElementById("expenseCount");

const averageExpense =
    document.getElementById("averageExpense");


// ------------------------------------------
// LOCAL STORAGE
// ------------------------------------------

function saveData() {

    localStorage.setItem(
        "splitlyMembers",
        JSON.stringify(members)
    );

    localStorage.setItem(
        "splitlyExpenses",
        JSON.stringify(expenses)
    );
}


// ------------------------------------------
// MONEY
// ------------------------------------------

function formatMoney(amount) {

    return "₹" + Number(amount).toFixed(2);
}


// ------------------------------------------
// ADD MEMBER
// ------------------------------------------

function addMember() {

    const name =
        memberInput.value.trim();


    if (!name) {

        showMessage(
            "Please enter a member name.",
            "error"
        );

        return;
    }


    if (members.length >= 20) {

        showMessage(
            "You can add up to 20 members.",
            "error"
        );

        return;
    }


    const exists =
        members.some(
            member =>
                member.name.toLowerCase() ===
                name.toLowerCase()
        );


    if (exists) {

        showMessage(
            "This member is already in the group.",
            "error"
        );

        return;
    }


    members.push({

        id: Date.now().toString(),

        name: name

    });


    memberInput.value = "";

    saveData();

    renderAll();

    showMessage(
        `${name} added to the group!`,
        "success"
    );
}


// ------------------------------------------
// DELETE MEMBER
// ------------------------------------------

function deleteMember(id) {

    const member =
        members.find(
            member => member.id === id
        );


    if (!member) {
        return;
    }


    const used =
        expenses.some(expense =>

            expense.paidBy === id ||

            expense.participants.some(
                participant =>
                    participant.memberId === id
            )

        );


    if (used) {

        showMessage(
            `${member.name} is already connected to an expense. Delete those expenses first.`,
            "error"
        );

        return;
    }


    members =
        members.filter(
            member => member.id !== id
        );


    saveData();

    renderAll();
}


// ------------------------------------------
// RENDER MEMBERS
// ------------------------------------------

function renderMembers() {

    memberBadge.textContent =
        `${members.length} member${members.length === 1 ? "" : "s"}`;


    if (members.length === 0) {

        membersList.innerHTML = `
            <div class="empty-mini">
                <span>👋</span>
                <p>Add people to get started.</p>
            </div>
        `;

        return;
    }


    membersList.innerHTML = "";


    members.forEach(member => {

        const item =
            document.createElement("div");

        item.className =
            "member-item";


        const firstLetter =
            member.name.charAt(0).toUpperCase();


        item.innerHTML = `

            <div class="member-info">

                <div class="member-avatar">
                    ${firstLetter}
                </div>

                <span>
                    ${escapeHTML(member.name)}
                </span>

            </div>

            <button
                class="delete-member"
                data-id="${member.id}"
                title="Remove member"
            >
                ✕
            </button>
        `;


        item.querySelector(".delete-member")
            .addEventListener(
                "click",
                () => deleteMember(member.id)
            );


        membersList.appendChild(item);
    });
}


// ------------------------------------------
// RENDER FORM MEMBERS
// ------------------------------------------

function renderExpenseMembers() {

    const currentPaidBy =
        paidBy.value;


    paidBy.innerHTML = `
        <option value="">
            Select who paid
        </option>
    `;


    members.forEach(member => {

        const option =
            document.createElement("option");

        option.value = member.id;

        option.textContent =
            member.name;

        paidBy.appendChild(option);
    });


    if (
        members.some(
            member => member.id === currentPaidBy
        )
    ) {

        paidBy.value = currentPaidBy;
    }


    renderParticipants();
}


// ------------------------------------------
// RENDER PARTICIPANTS
// ------------------------------------------

function renderParticipants() {

    if (members.length === 0) {

        participantsList.innerHTML = `
            <p class="helper-text">
                Add members first.
            </p>
        `;

        customAmounts.innerHTML = "";

        return;
    }


    participantsList.innerHTML = "";


    members.forEach(member => {

        const label =
            document.createElement("label");

        label.className =
            "participant-option";


        label.innerHTML = `

            <input
                type="checkbox"
                value="${member.id}"
                class="participant-checkbox"
            >

            <span>
                ${escapeHTML(member.name)}
            </span>

        `;


        participantsList.appendChild(label);
    });


    updateCustomInputs();
}


// ------------------------------------------
// SELECT ALL
// ------------------------------------------

selectAllBtn.addEventListener(
    "click",
    () => {

        const checkboxes =
            document.querySelectorAll(
                ".participant-checkbox"
            );


        const allSelected =
            checkboxes.length > 0 &&
            [...checkboxes].every(
                checkbox => checkbox.checked
            );


        checkboxes.forEach(
            checkbox => {
                checkbox.checked = !allSelected;
            }
        );


        updateCustomInputs();
    }
);


// ------------------------------------------
// SPLIT MODE
// ------------------------------------------

document
    .querySelectorAll(
        'input[name="splitMode"]'
    )
    .forEach(radio => {

        radio.addEventListener(
            "change",
            updateCustomInputs
        );

    });


function updateCustomInputs() {

    const mode =
        document.querySelector(
            'input[name="splitMode"]:checked'
        ).value;


    if (mode !== "custom") {

        customAmounts.classList.add("hidden");

        customAmounts.innerHTML = "";

        return;
    }


    customAmounts.classList.remove("hidden");


    const selected =
        getSelectedParticipants();


    if (selected.length === 0) {

        customAmounts.innerHTML = `
            <p class="helper-text">
                Select participants to enter custom amounts.
            </p>
        `;

        return;
    }


    customAmounts.innerHTML = "";


    selected.forEach(memberId => {

        const member =
            members.find(
                m => m.id === memberId
            );


        const row =
            document.createElement("div");

        row.className =
            "custom-row";


        row.innerHTML = `

            <label>
                ${escapeHTML(member.name)}
            </label>

            <input
                type="number"
                min="0"
                step="0.01"
                class="custom-amount-input"
                data-member-id="${memberId}"
                placeholder="₹0.00"
            >
        `;


        customAmounts.appendChild(row);
    });
}


// Update custom fields whenever participant selection changes

participantsList.addEventListener(
    "change",
    updateCustomInputs
);


// ------------------------------------------
// GET SELECTED PARTICIPANTS
// ------------------------------------------

function getSelectedParticipants() {

    return [
        ...document.querySelectorAll(
            ".participant-checkbox:checked"
        )
    ].map(
        checkbox => checkbox.value
    );
}


// ------------------------------------------
// ADD EXPENSE
// ------------------------------------------

expenseForm.addEventListener(
    "submit",
    function(event) {

        event.preventDefault();


        if (members.length < 2) {

            showMessage(
                "Add at least 2 members before creating an expense.",
                "error"
            );

            return;
        }


        const title =
            expenseTitle.value.trim();


        const amount =
            Number(expenseAmount.value);


        const category =
            expenseCategory.value;


        const payer =
            paidBy.value;


        const participants =
            getSelectedParticipants();


        const mode =
            document.querySelector(
                'input[name="splitMode"]:checked'
            ).value;


        // Validation

        if (!title) {

            showMessage(
                "Please enter an expense name.",
                "error"
            );

            return;
        }


        if (!amount || amount <= 0) {

            showMessage(
                "Please enter a valid amount.",
                "error"
            );

            return;
        }


        if (!payer) {

            showMessage(
                "Please select who paid.",
                "error"
            );

            return;
        }


        if (participants.length === 0) {

            showMessage(
                "Select at least one participant.",
                "error"
            );

            return;
        }


        let splits = [];


        // Equal split

        if (mode === "equal") {

            const each =
                amount / participants.length;


            splits =
                participants.map(
                    memberId => ({

                        memberId: memberId,

                        amount: Number(
                            each.toFixed(2)
                        )

                    })
                );


            // Correct rounding difference

            const roundedTotal =
                splits.reduce(
                    (sum, split) =>
                        sum + split.amount,
                    0
                );


            const difference =
                Number(
                    (amount - roundedTotal)
                        .toFixed(2)
                );


            if (difference !== 0) {

                splits[0].amount =
                    Number(
                        (
                            splits[0].amount +
                            difference
                        ).toFixed(2)
                    );
            }

        }

        // Custom split

        else {

            const inputs =
                document.querySelectorAll(
                    ".custom-amount-input"
                );


            let customTotal = 0;


            inputs.forEach(input => {

                const value =
                    Number(input.value) || 0;


                customTotal += value;


                if (value > 0) {

                    splits.push({

                        memberId:
                            input.dataset.memberId,

                        amount:
                            Number(value.toFixed(2))

                    });
                }
            });


            customTotal =
                Number(customTotal.toFixed(2));


            if (
                Math.abs(
                    customTotal - amount
                ) > 0.01
            ) {

                showMessage(
                    `Custom amounts must add up to ${formatMoney(amount)}.`,
                    "error"
                );

                return;
            }


            if (splits.length === 0) {

                showMessage(
                    "Enter at least one custom amount.",
                    "error"
                );

                return;
            }
        }


        const expense = {

            id:
                Date.now().toString(),

            title: title,

            amount:
                Number(amount.toFixed(2)),

            category: category,

            paidBy: payer,

            participants:
                splits,

            date:
                new Date().toISOString()

        };


        expenses.unshift(expense);


        saveData();


        expenseForm.reset();


        document.querySelector(
            'input[value="equal"]'
        ).checked = true;


        customAmounts.classList.add("hidden");


        saveData();

        renderAll();


        showMessage(
            "Expense added successfully! 🎉",
            "success"
        );
    }
);


// ------------------------------------------
// DELETE EXPENSE
// ------------------------------------------

function deleteExpense(id) {

    expenses =
        expenses.filter(
            expense =>
                expense.id !== id
        );


    saveData();

    renderAll();
}


// ------------------------------------------
// CALCULATE BALANCES
// ------------------------------------------

function calculateBalances() {

    const balances = {};


    members.forEach(member => {

        balances[member.id] = 0;

    });


    expenses.forEach(expense => {

        // Person who paid gets credit

        balances[expense.paidBy] +=
            expense.amount;


        // Participants owe their share

        expense.participants.forEach(split => {

            balances[split.memberId] -=
                split.amount;

        });

    });


    return balances;
}


// ------------------------------------------
// RENDER BALANCES
// ------------------------------------------

function renderBalances() {

    if (members.length === 0) {

        balancesList.innerHTML = `
            <div class="empty-state">
                <span>⚖️</span>
                <h4>No balances yet</h4>
                <p>
                    Add members and expenses to see balances.
                </p>
            </div>
        `;

        return;
    }


    const balances =
        calculateBalances();


    balancesList.innerHTML = "";


    members.forEach(member => {

        const balance =
            balances[member.id];


        const item =
            document.createElement("div");

        item.className =
            "balance-item";


        let statusClass =
            "neutral";

        let text =
            "Settled";


        if (balance > 0.009) {

            statusClass =
                "positive";

            text =
                `Gets ${formatMoney(balance)}`;

        } else if (balance < -0.009) {

            statusClass =
                "negative";

            text =
                `Owes ${formatMoney(
                    Math.abs(balance)
                )}`;

        }


        item.innerHTML = `

            <div class="balance-person">

                <div class="member-avatar">
                    ${member.name
                        .charAt(0)
                        .toUpperCase()}
                </div>

                <span>
                    ${escapeHTML(member.name)}
                </span>

            </div>

            <span
                class="balance-amount ${statusClass}"
            >
                ${text}
            </span>
        `;


        balancesList.appendChild(item);
    });
}


// ------------------------------------------
// SETTLEMENT ALGORITHM
// ------------------------------------------

function calculateSettlements() {

    const balances =
        calculateBalances();


    const creditors = [];

    const debtors = [];


    Object.entries(balances)
        .forEach(([memberId, balance]) => {

            if (balance > 0.009) {

                creditors.push({

                    memberId: memberId,

                    amount: balance

                });

            }


            if (balance < -0.009) {

                debtors.push({

                    memberId: memberId,

                    amount: Math.abs(balance)

                });

            }

        });


    // Largest balances first

    creditors.sort(
        (a, b) =>
            b.amount - a.amount
    );


    debtors.sort(
        (a, b) =>
            b.amount - a.amount
    );


    const settlements = [];


    let i = 0;
    let j = 0;


    while (
        i < debtors.length &&
        j < creditors.length
    ) {

        const debtor =
            debtors[i];

        const creditor =
            creditors[j];


        const amount =
            Math.min(
                debtor.amount,
                creditor.amount
            );


        settlements.push({

            from:
                debtor.memberId,

            to:
                creditor.memberId,

            amount:
                Number(
                    amount.toFixed(2)
                )

        });


        debtor.amount -= amount;

        creditor.amount -= amount;


        if (
            debtor.amount <= 0.009
        ) {

            i++;

        }


        if (
            creditor.amount <= 0.009
        ) {

            j++;

        }

    }


    return settlements;
}


// ------------------------------------------
// RENDER SETTLEMENTS
// ------------------------------------------

function renderSettlements() {

    const settlements =
        calculateSettlements();


    if (settlements.length === 0) {

        settlementsList.innerHTML = `
            <div class="empty-state">
                <span>🤝</span>
                <h4>All settled</h4>
                <p>
                    Everyone is currently even.
                </p>
            </div>
        `;

        return;
    }


    settlementsList.innerHTML = "";


    settlements.forEach(settlement => {

        const from =
            members.find(
                member =>
                    member.id ===
                    settlement.from
            );


        const to =
            members.find(
                member =>
                    member.id ===
                    settlement.to
            );


        const item =
            document.createElement("div");

        item.className =
            "settlement-item";


        item.innerHTML = `

            <div class="settlement-names">

                <span>
                    ${escapeHTML(from.name)}
                </span>

                <span class="settlement-arrow">
                    →
                </span>

                <span>
                    ${escapeHTML(to.name)}
                </span>

            </div>

            <span class="settlement-amount">
                ${formatMoney(
                    settlement.amount
                )}
            </span>
        `;


        settlementsList.appendChild(item);
    });
}


// ------------------------------------------
// EXPENSE HISTORY
// ------------------------------------------

function renderExpenseHistory() {

    let filtered =
        [...expenses];


    const search =
        expenseSearch.value
            .trim()
            .toLowerCase();


    const category =
        historyFilter.value;


    const sort =
        historySort.value;


    // Search

    if (search) {

        filtered =
            filtered.filter(expense =>

                expense.title
                    .toLowerCase()
                    .includes(search)

            );
    }


    // Category

    if (category !== "all") {

        filtered =
            filtered.filter(
                expense =>
                    expense.category ===
                    category
            );
    }


    // Sorting

    if (sort === "newest") {

        filtered.sort(
            (a, b) =>
                new Date(b.date) -
                new Date(a.date)
        );

    } else if (sort === "oldest") {

        filtered.sort(
            (a, b) =>
                new Date(a.date) -
                new Date(b.date)
        );

    } else if (sort === "highest") {

        filtered.sort(
            (a, b) =>
                b.amount - a.amount
        );

    } else if (sort === "lowest") {

        filtered.sort(
            (a, b) =>
                a.amount - b.amount
        );
    }


    if (filtered.length === 0) {

        expenseHistory.innerHTML = `
            <div class="empty-state">
                <span>🔎</span>
                <h4>No matching expenses</h4>
                <p>
                    Try changing your search or filter.
                </p>
            </div>
        `;

        return;
    }


    expenseHistory.innerHTML = "";


    filtered.forEach(expense => {

        const payer =
            members.find(
                member =>
                    member.id ===
                    expense.paidBy
            );


        const item =
            document.createElement("div");

        item.className =
            "expense-item";


        const icons = {

            Food: "🍕",

            Travel: "🚗",

            Stay: "🏨",

            Entertainment: "🎮",

            Shopping: "🛍️",

            Other: "📦"

        };


        const date =
            new Date(
                expense.date
            ).toLocaleDateString(
                "en-IN",
                {
                    day: "numeric",
                    month: "short",
                    year: "numeric"
                }
            );


        item.innerHTML = `

            <div class="expense-icon">
                ${icons[expense.category] || "📦"}
            </div>


            <div>

                <div class="expense-title">
                    ${escapeHTML(
                        expense.title
                    )}
                </div>

                <div class="expense-meta">
                    Paid by
                    ${escapeHTML(
                        payer
                            ? payer.name
                            : "Unknown"
                    )}
                    •
                    ${expense.category}
                    •
                    ${date}
                </div>

            </div>


            <div class="expense-amount">
                ${formatMoney(
                    expense.amount
                )}
            </div>


            <button
                class="delete-expense"
                data-id="${expense.id}"
                title="Delete expense"
            >
                ✕
            </button>
        `;


        item.querySelector(
            ".delete-expense"
        ).addEventListener(
            "click",
            () => deleteExpense(expense.id)
        );


        expenseHistory.appendChild(item);
    });
}


// ------------------------------------------
// STATISTICS
// ------------------------------------------

function updateStatistics() {

    const total =
        expenses.reduce(
            (sum, expense) =>
                sum + expense.amount,
            0
        );


    const average =
        expenses.length > 0
            ? total / expenses.length
            : 0;


    totalSpent.textContent =
        formatMoney(total);


    memberCount.textContent =
        members.length;


    expenseCount.textContent =
        expenses.length;


    averageExpense.textContent =
        formatMoney(average);
}


// ------------------------------------------
// RESET GROUP
// ------------------------------------------

resetBtn.addEventListener(
    "click",
    () => {

        if (
            members.length === 0 &&
            expenses.length === 0
        ) {

            return;
        }


        const confirmed =
            confirm(
                "Are you sure you want to reset the entire group? All members and expenses will be removed."
            );


        if (!confirmed) {
            return;
        }


        members = [];

        expenses = [];


        saveData();

        renderAll();

        showMessage(
            "Group has been reset.",
            "success"
        );
    }
);


// ------------------------------------------
// SEARCH / FILTER EVENTS
// ------------------------------------------

expenseSearch.addEventListener(
    "input",
    renderExpenseHistory
);

historyFilter.addEventListener(
    "change",
    renderExpenseHistory
);

historySort.addEventListener(
    "change",
    renderExpenseHistory
);


// ------------------------------------------
// ADD MEMBER EVENTS
// ------------------------------------------

addMemberBtn.addEventListener(
    "click",
    addMember
);


memberInput.addEventListener(
    "keydown",
    event => {

        if (event.key === "Enter") {

            event.preventDefault();

            addMember();
        }
    }
);


// ------------------------------------------
// MESSAGE
// ------------------------------------------

function showMessage(
    message,
    type
) {

    formMessage.textContent =
        message;

    formMessage.className =
        `form-message ${type}`;


    setTimeout(
        () => {

            formMessage.textContent = "";

            formMessage.className =
                "form-message";

        },
        3500
    );
}


// ------------------------------------------
// ESCAPE HTML
// ------------------------------------------

function escapeHTML(text) {

    const div =
        document.createElement("div");

    div.textContent =
        text;

    return div.innerHTML;
}


// ------------------------------------------
// RENDER EVERYTHING
// ------------------------------------------

function renderAll() {

    renderMembers();

    renderExpenseMembers();

    renderBalances();

    renderSettlements();

    renderExpenseHistory();

    updateStatistics();
}


// ------------------------------------------
// INITIAL LOAD
// ------------------------------------------

renderAll();