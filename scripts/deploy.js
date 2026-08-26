const hre = require("hardhat");

async function main() {
  const [deployer, arbitrator] = await hre.ethers.getSigners();

  console.log("Deployer:", deployer.address);
  console.log("Arbitrator:", arbitrator.address);

  const FreelanceEscrow =
    await hre.ethers.getContractFactory("FreelanceEscrow");

  const escrow =
    await FreelanceEscrow.deploy(arbitrator.address);

  await escrow.waitForDeployment();

  console.log(
    "FreelanceEscrow deployed to:",
    await escrow.getAddress()
  );
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});