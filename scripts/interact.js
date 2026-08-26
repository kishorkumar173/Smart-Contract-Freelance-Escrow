const hre = require("hardhat");

async function main() {
    const [client, freelancer, arbitrator] =
        await hre.ethers.getSigners();

    console.log("Client     :", client.address);
    console.log("Freelancer :", freelancer.address);
    console.log("Arbitrator :", arbitrator.address);

    const contractAddress =
        "0x5FbDB2315678afecb367f032d93F642f64180aa3";

    const escrow = await hre.ethers.getContractAt(
        "FreelanceEscrow",
        contractAddress
    );

    console.log("\nContract:", contractAddress);

    // Check escrow
    let details = await escrow.getEscrowDetails(1);

    console.log("\n--- BEFORE START WORK ---");
    console.log("Project ID :", details[0].toString());
    console.log("Client     :", details[1]);
    console.log("Freelancer :", details[2]);
    console.log(
        "Amount     :",
        hre.ethers.formatEther(details[3]),
        "ETH"
    );
    console.log("State      :", details[4].toString());

    // Start work as freelancer
    console.log("\nStarting work as freelancer...");

    const startTx = await escrow
        .connect(freelancer)
        .startWork(1);

    await startTx.wait();

    console.log("startWork SUCCESS");
    console.log("Transaction:", startTx.hash);

    // Check new state
    details = await escrow.getEscrowDetails(1);

    console.log("\n--- AFTER START WORK ---");
    console.log("State:", details[4].toString());

    // Submit work as freelancer
    console.log("\nSubmitting work as freelancer...");

    const submitTx = await escrow
        .connect(freelancer)
        .submitWork(1);

    await submitTx.wait();

    console.log("submitWork SUCCESS");
    console.log("Transaction:", submitTx.hash);

    // Check state
    details = await escrow.getEscrowDetails(1);

    console.log("\n--- AFTER SUBMIT WORK ---");
    console.log("State:", details[4].toString());

    // Approve and release as client
    console.log("\nApproving work as client...");

    const releaseTx = await escrow
        .connect(client)
        .approveAndReleasePayment(1);

    await releaseTx.wait();

    console.log("Payment release SUCCESS");
    console.log("Transaction:", releaseTx.hash);

    // Final state
    details = await escrow.getEscrowDetails(1);

    console.log("\n--- FINAL ESCROW STATE ---");
    console.log("Project ID :", details[0].toString());
    console.log("Amount     :", hre.ethers.formatEther(details[3]), "ETH");
    console.log("State      :", details[4].toString());

    const contractBalance =
        await escrow.getContractBalance();

    console.log(
        "Contract Balance:",
        hre.ethers.formatEther(contractBalance),
        "ETH"
    );
}

main().catch((error) => {
    console.error(error);
    process.exitCode = 1;
});