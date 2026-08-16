pragma solidity ^0.8.26;

contract DonationRegistry {
    address public immutable relayer;

    struct UnitRecord {
        bytes32 donationId;
        bytes32 requestId;
        bytes32 evidenceHash;
        bytes32 actorHash;
        uint64 registeredAt;
        bool exists;
    }

    mapping(bytes32 => UnitRecord) private units;

    event UnitRegistered(
        bytes32 indexed unitId,
        bytes32 indexed donationId,
        bytes32 indexed requestId,
        bytes32 evidenceHash,
        bytes32 actorHash,
        uint64 registeredAt
    );

    error NotRelayer();
    error AlreadyRegistered();

    constructor(address relayer_) {
        relayer = relayer_;
    }

    modifier onlyRelayer() {
        if (msg.sender != relayer) revert NotRelayer();
        _;
    }

    function registerUnit(
        bytes32 unitId,
        bytes32 donationId,
        bytes32 requestId,
        bytes32 evidenceHash,
        bytes32 actorHash
    ) external onlyRelayer {
        if (units[unitId].exists) revert AlreadyRegistered();
        uint64 registeredAt = uint64(block.timestamp);
        units[unitId] = UnitRecord({
            donationId: donationId,
            requestId: requestId,
            evidenceHash: evidenceHash,
            actorHash: actorHash,
            registeredAt: registeredAt,
            exists: true
        });
        emit UnitRegistered(unitId, donationId, requestId, evidenceHash, actorHash, registeredAt);
    }

    function getUnit(bytes32 unitId)
        external
        view
        returns (
            bytes32 donationId,
            bytes32 requestId,
            bytes32 evidenceHash,
            bytes32 actorHash,
            uint64 registeredAt,
            bool exists
        )
    {
        UnitRecord storage row = units[unitId];
        return (row.donationId, row.requestId, row.evidenceHash, row.actorHash, row.registeredAt, row.exists);
    }
}
