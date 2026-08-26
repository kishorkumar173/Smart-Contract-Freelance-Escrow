const { expect } = require("chai");

describe("FreelanceEscrow", function () {

    let escrow;
    let client;
    let freelancer;
    let arbitrator;
    let otherUser;

    beforeEach(async function () {

        [client, freelancer, arbitrator, otherUser] =
            await ethers.getSigners();

        const FreelanceEscrow =
            await ethers.getContractFactory("FreelanceEscrow");

        escrow =
            await FreelanceEscrow.deploy(arbitrator.address);

        await escrow.waitForDeployment();
    });


    // ------------------------------------------------
    // 1. DEPLOYMENT
    // ------------------------------------------------

    it("should deploy the contract correctly", async function () {

        expect(await escrow.arbitrator())
            .to.equal(arbitrator.address);

    });


    // ------------------------------------------------
    // 2. CREATE ESCROW
    // ------------------------------------------------

    it("should create and fund an escrow", async function () {

        const amount = ethers.parseEther("1");

        await escrow.connect(client).createEscrow(
            freelancer.address,
            { value: amount }
        );

        const details =
            await escrow.getEscrowDetails(1);

        expect(details[0]).to.equal(1);
        expect(details[1]).to.equal(client.address);
        expect(details[2]).to.equal(freelancer.address);
        expect(details[3]).to.equal(amount);

        // FUNDED = 1
        expect(details[4]).to.equal(1);
    });


    // ------------------------------------------------
    // 3. INVALID FREELANCER
    // ------------------------------------------------

    it("should reject an invalid freelancer address", async function () {

        await expect(
            escrow.connect(client).createEscrow(
                ethers.ZeroAddress,
                {
                    value: ethers.parseEther("1")
                }
            )
        ).to.be.revertedWith(
            "Invalid freelancer address"
        );

    });


    // ------------------------------------------------
    // 4. ZERO FUNDING
    // ------------------------------------------------

    it("should reject zero escrow amount", async function () {

        await expect(
            escrow.connect(client).createEscrow(
                freelancer.address
            )
        ).to.be.revertedWith(
            "Escrow amount must be greater than zero"
        );

    });


    // ------------------------------------------------
    // 5. FREELANCER STARTS WORK
    // ------------------------------------------------

    it("should allow freelancer to start work", async function () {

        await escrow.connect(client).createEscrow(
            freelancer.address,
            {
                value: ethers.parseEther("1")
            }
        );

        await escrow.connect(freelancer).startWork(1);

        const details =
            await escrow.getEscrowDetails(1);

        // IN_PROGRESS = 2
        expect(details[4]).to.equal(2);

    });


    // ------------------------------------------------
    // 6. UNAUTHORIZED START
    // ------------------------------------------------

    it("should prevent client from starting work", async function () {

        await escrow.connect(client).createEscrow(
            freelancer.address,
            {
                value: ethers.parseEther("1")
            }
        );

        await expect(
            escrow.connect(client).startWork(1)
        ).to.be.revertedWith(
            "Only freelancer can perform this action"
        );

    });


    // ------------------------------------------------
    // 7. WORK SUBMISSION
    // ------------------------------------------------

    it("should allow freelancer to submit work", async function () {

        await escrow.connect(client).createEscrow(
            freelancer.address,
            {
                value: ethers.parseEther("1")
            }
        );

        await escrow.connect(freelancer).startWork(1);

        await escrow.connect(freelancer).submitWork(1);

        const details =
            await escrow.getEscrowDetails(1);

        // SUBMITTED = 3
        expect(details[4]).to.equal(3);

    });


    // ------------------------------------------------
    // 8. PAYMENT RELEASE
    // ------------------------------------------------

    it("should release payment to freelancer", async function () {

        const amount = ethers.parseEther("1");

        await escrow.connect(client).createEscrow(
            freelancer.address,
            {
                value: amount
            }
        );

        await escrow.connect(freelancer).startWork(1);

        await escrow.connect(freelancer).submitWork(1);

        const balanceBefore =
            await ethers.provider.getBalance(
                freelancer.address
            );

        await escrow.connect(client)
            .approveAndReleasePayment(1);

        const balanceAfter =
            await ethers.provider.getBalance(
                freelancer.address
            );

        expect(balanceAfter - balanceBefore)
            .to.equal(amount);

        const details =
            await escrow.getEscrowDetails(1);

        // COMPLETED = 4
        expect(details[4]).to.equal(4);

        expect(details[3]).to.equal(0);

    });


    // ------------------------------------------------
    // 9. DOUBLE PAYMENT PROTECTION
    // ------------------------------------------------

    it("should prevent payment from being released twice", async function () {

        await escrow.connect(client).createEscrow(
            freelancer.address,
            {
                value: ethers.parseEther("1")
            }
        );

        await escrow.connect(freelancer).startWork(1);

        await escrow.connect(freelancer).submitWork(1);

        await escrow.connect(client)
            .approveAndReleasePayment(1);

        await expect(
            escrow.connect(client)
                .approveAndReleasePayment(1)
        ).to.be.revertedWith(
            "Work has not been submitted"
        );

    });


    // ------------------------------------------------
    // 10. CANCEL AND REFUND
    // ------------------------------------------------

    it("should allow client to cancel and receive refund", async function () {

        const amount = ethers.parseEther("1");

        await escrow.connect(client).createEscrow(
            freelancer.address,
            {
                value: amount
            }
        );

        const balanceBefore =
            await ethers.provider.getBalance(
                client.address
            );

        const tx =
            await escrow.connect(client)
                .cancelAndRefund(1);

        const receipt =
            await tx.wait();

        const gasUsed =
            receipt.gasUsed * receipt.gasPrice;

        const balanceAfter =
            await ethers.provider.getBalance(
                client.address
            );

        expect(balanceAfter - balanceBefore + gasUsed)
            .to.equal(amount);

        const details =
            await escrow.getEscrowDetails(1);

        // REFUNDED = 7
        expect(details[4]).to.equal(7);

        expect(details[3]).to.equal(0);

    });


    // ------------------------------------------------
    // 11. UNAUTHORIZED REFUND
    // ------------------------------------------------

    it("should prevent freelancer from cancelling escrow", async function () {

        await escrow.connect(client).createEscrow(
            freelancer.address,
            {
                value: ethers.parseEther("1")
            }
        );

        await expect(
            escrow.connect(freelancer)
                .cancelAndRefund(1)
        ).to.be.revertedWith(
            "Only client can perform this action"
        );

    });


    // ------------------------------------------------
    // 12. DISPUTE
    // ------------------------------------------------

    it("should allow client to raise a dispute", async function () {

        await escrow.connect(client).createEscrow(
            freelancer.address,
            {
                value: ethers.parseEther("1")
            }
        );

        await escrow.connect(freelancer)
            .startWork(1);

        await escrow.connect(client)
            .raiseDispute(1);

        const details =
            await escrow.getEscrowDetails(1);

        // DISPUTED = 6
        expect(details[4]).to.equal(6);

    });


    // ------------------------------------------------
    // 13. ARBITRATOR RESOLUTION
    // ------------------------------------------------

    it("should allow arbitrator to release disputed funds", async function () {

        const amount = ethers.parseEther("1");

        await escrow.connect(client).createEscrow(
            freelancer.address,
            {
                value: amount
            }
        );

        await escrow.connect(freelancer)
            .startWork(1);

        await escrow.connect(freelancer)
            .raiseDispute(1);

        const balanceBefore =
            await ethers.provider.getBalance(
                freelancer.address
            );

        await escrow.connect(arbitrator)
            .resolveDispute(1, true);

        const balanceAfter =
            await ethers.provider.getBalance(
                freelancer.address
            );

        expect(balanceAfter - balanceBefore)
            .to.equal(amount);

    });


    // ------------------------------------------------
    // 14. ARBITRATOR REFUND
    // ------------------------------------------------

    it("should allow arbitrator to refund client", async function () {

        const amount = ethers.parseEther("1");

        await escrow.connect(client).createEscrow(
            freelancer.address,
            {
                value: amount
            }
        );

        await escrow.connect(freelancer)
            .startWork(1);

        await escrow.connect(freelancer)
            .raiseDispute(1);

        await escrow.connect(arbitrator)
            .resolveDispute(1, false);

        const details =
            await escrow.getEscrowDetails(1);

        // REFUNDED = 7
        expect(details[4]).to.equal(7);

        expect(details[3]).to.equal(0);

    });


    // ------------------------------------------------
    // 15. CONTRACT BALANCE
    // ------------------------------------------------

    it("should have correct contract balance after funding", async function () {

        const amount = ethers.parseEther("2");

        await escrow.connect(client).createEscrow(
            freelancer.address,
            {
                value: amount
            }
        );

        const balance =
            await escrow.getContractBalance();

        expect(balance).to.equal(amount);

    });

});