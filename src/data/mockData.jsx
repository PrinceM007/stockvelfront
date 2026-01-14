export const members = [
  {
    id: 1,
    memberCode: "MBR001",
    name: "Phila",
    surname: "Mabuza",
    employer: "Govt",
    contribution: 500,
    loanLimit: 5000,
    balance: 3200,
  },
  {
    id: 2,
    memberCode: "MBR002",
    name: "Noncedo",
    surname: "Shabangu",
    employer: "Private",
    contribution: 700,
    loanLimit: 7000,
    balance: 1200,
  },
];

export const contributions = [
  {
    id: 1,
    memberCode: "MBR001",
    month: "January",
    amount: 500,
    penalty: 0,
  },
  {
    id: 2,
    memberCode: "MBR002",
    month: "January",
    amount: 400,
    penalty: 100,
  },
];

export const loans = [
  {
    id: 1,
    memberCode: "MBR001",
    amount: 3000,
    interest: 15,
    balance: 3200,
    status: "Approved",
  },
];
