pragma solidity ^0.8.26;

import {Test} from "forge-std/Test.sol";
import {DonationRegistry} from "../src/DonationRegistry.sol";

contract DonationRegistryTest is Test {
    DonationRegistry internal registry;
    address internal relayer = address(0xA11CE);

    function setUp() public {
        registry = new DonationRegistry(relayer);
    }

    function testRegisterAndGet() public {
        bytes32 unitId = keccak256("u1");
        vm.prank(relayer);
        registry.registerUnit(unitId, keccak256("d1"), keccak256("r1"), keccak256("ev"), keccak256("actor"));
        (bytes32 donationId,, bytes32 evidenceHash,, uint64 registeredAt, bool exists) = registry.getUnit(unitId);
        assertTrue(exists);
        assertEq(donationId, keccak256("d1"));
        assertEq(evidenceHash, keccak256("ev"));
        assertGt(registeredAt, 0);
    }

    function testDuplicateReverts() public {
        bytes32 unitId = keccak256("u1");
        vm.prank(relayer);
        registry.registerUnit(unitId, keccak256("d1"), keccak256("r1"), keccak256("ev"), keccak256("actor"));
        vm.prank(relayer);
        vm.expectRevert(DonationRegistry.AlreadyRegistered.selector);
        registry.registerUnit(unitId, keccak256("d1"), keccak256("r1"), keccak256("ev"), keccak256("actor"));
    }

    function testNonRelayerReverts() public {
        vm.expectRevert(DonationRegistry.NotRelayer.selector);
        registry.registerUnit(keccak256("u"), keccak256("d"), keccak256("r"), keccak256("e"), keccak256("a"));
    }
}
