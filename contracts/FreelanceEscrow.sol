// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

contract FreelanceEscrow {

    enum State {
        CREATED,
        FUNDED,
        IN_PROGRESS,
        SUBMITTED,
        COMPLETED,
        CANCELLED,
        DISPUTED,
        REFUNDED
    }

    struct Escrow {
        uint256 projectId;
        address payable client;
        address payable freelancer;
        uint256 amount;
        State state;
        uint256 createdAt;
    }

    address public arbitrator;
    uint256 private nextProjectId;

    mapping(uint256 => Escrow) public escrows;

    event EscrowCreated(
        uint256 indexed projectId,
        address indexed client,
        address indexed freelancer,
        uint256 amount
    );

    event FundsDeposited(
        uint256 indexed projectId,
        uint256 amount
    );

    event WorkStarted(
        uint256 indexed projectId
    );

    event WorkSubmitted(
        uint256 indexed projectId
    );

    event PaymentReleased(
        uint256 indexed projectId,
        address indexed freelancer,
        uint256 amount
    );

    event RefundIssued(
        uint256 indexed projectId,
        address indexed client,
        uint256 amount
    );

    event DisputeRaised(
        uint256 indexed projectId,
        address indexed raisedBy
    );

    event DisputeResolved(
        uint256 indexed projectId,
        bool releaseToFreelancer
    );

    modifier onlyClient(uint256 projectId) {
        require(
            msg.sender == escrows[projectId].client,
            "Only client can perform this action"
        );
        _;
    }

    modifier onlyFreelancer(uint256 projectId) {
        require(
            msg.sender == escrows[projectId].freelancer,
            "Only freelancer can perform this action"
        );
        _;
    }

    modifier onlyArbitrator() {
        require(
            msg.sender == arbitrator,
            "Only arbitrator can perform this action"
        );
        _;
    }

    constructor(address _arbitrator) {
        require(
            _arbitrator != address(0),
            "Invalid arbitrator address"
        );

        arbitrator = _arbitrator;
        nextProjectId = 1;
    }

    function createEscrow(
        address payable _freelancer
    ) external payable returns (uint256) {

        require(
            _freelancer != address(0),
            "Invalid freelancer address"
        );

        require(
            _freelancer != msg.sender,
            "Client cannot be freelancer"
        );

        require(
            msg.value > 0,
            "Escrow amount must be greater than zero"
        );

        uint256 projectId = nextProjectId++;

        escrows[projectId] = Escrow({
            projectId: projectId,
            client: payable(msg.sender),
            freelancer: _freelancer,
            amount: msg.value,
            state: State.FUNDED,
            createdAt: block.timestamp
        });

        emit EscrowCreated(
            projectId,
            msg.sender,
            _freelancer,
            msg.value
        );

        emit FundsDeposited(
            projectId,
            msg.value
        );

        return projectId;
    }

    function startWork(
        uint256 projectId
    )
        external
        onlyFreelancer(projectId)
    {
        require(
            escrows[projectId].state == State.FUNDED,
            "Escrow is not funded"
        );

        escrows[projectId].state = State.IN_PROGRESS;

        emit WorkStarted(projectId);
    }

    function submitWork(
        uint256 projectId
    )
        external
        onlyFreelancer(projectId)
    {
        require(
            escrows[projectId].state == State.IN_PROGRESS,
            "Work is not in progress"
        );

        escrows[projectId].state = State.SUBMITTED;

        emit WorkSubmitted(projectId);
    }

    function approveAndReleasePayment(
        uint256 projectId
    )
        external
        onlyClient(projectId)
    {
        Escrow storage escrow = escrows[projectId];

        require(
            escrow.state == State.SUBMITTED,
            "Work has not been submitted"
        );

        uint256 payment = escrow.amount;

        escrow.amount = 0;
        escrow.state = State.COMPLETED;

        (bool success, ) = escrow.freelancer.call{
            value: payment
        }("");

        require(
            success,
            "Payment transfer failed"
        );

        emit PaymentReleased(
            projectId,
            escrow.freelancer,
            payment
        );
    }

    function cancelAndRefund(
        uint256 projectId
    )
        external
        onlyClient(projectId)
    {
        Escrow storage escrow = escrows[projectId];

        require(
            escrow.state == State.FUNDED,
            "Escrow cannot be cancelled now"
        );

        uint256 refundAmount = escrow.amount;

        escrow.amount = 0;
        escrow.state = State.REFUNDED;

        (bool success, ) = escrow.client.call{
            value: refundAmount
        }("");

        require(
            success,
            "Refund transfer failed"
        );

        emit RefundIssued(
            projectId,
            escrow.client,
            refundAmount
        );
    }

    function raiseDispute(
        uint256 projectId
    )
        external
    {
        Escrow storage escrow = escrows[projectId];

        require(
            msg.sender == escrow.client ||
            msg.sender == escrow.freelancer,
            "Only participants can raise dispute"
        );

        require(
            escrow.state == State.IN_PROGRESS ||
            escrow.state == State.SUBMITTED,
            "Dispute cannot be raised now"
        );

        escrow.state = State.DISPUTED;

        emit DisputeRaised(
            projectId,
            msg.sender
        );
    }

    function resolveDispute(
        uint256 projectId,
        bool releaseToFreelancer
    )
        external
        onlyArbitrator
    {
        Escrow storage escrow = escrows[projectId];

        require(
            escrow.state == State.DISPUTED,
            "Escrow is not disputed"
        );

        uint256 amount = escrow.amount;

        escrow.amount = 0;

        if (releaseToFreelancer) {

            escrow.state = State.COMPLETED;

            (bool success, ) = escrow.freelancer.call{
                value: amount
            }("");

            require(
                success,
                "Payment transfer failed"
            );

            emit PaymentReleased(
                projectId,
                escrow.freelancer,
                amount
            );

        } else {

            escrow.state = State.REFUNDED;

            (bool success, ) = escrow.client.call{
                value: amount
            }("");

            require(
                success,
                "Refund transfer failed"
            );

            emit RefundIssued(
                projectId,
                escrow.client,
                amount
            );
        }

        emit DisputeResolved(
            projectId,
            releaseToFreelancer
        );
    }

    function getEscrowDetails(
        uint256 projectId
    )
        external
        view
        returns (
            uint256,
            address,
            address,
            uint256,
            State,
            uint256
        )
    {
        Escrow memory escrow = escrows[projectId];

        return (
            escrow.projectId,
            escrow.client,
            escrow.freelancer,
            escrow.amount,
            escrow.state,
            escrow.createdAt
        );
    }

    function getContractBalance()
        external
        view
        returns (uint256)
    {
        return address(this).balance;
    }
}