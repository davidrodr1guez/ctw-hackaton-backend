pragma solidity ^0.8.26;

import {Script} from "forge-std/Script.sol";
import {DonationRegistry} from "../src/DonationRegistry.sol";

contract Deploy is Script {
    function run() external {
        uint256 key = vm.envOr("RELAYER_PRIVATE_KEY", uint256(0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80));
        address relayer = vm.addr(key);
        vm.startBroadcast(key);
        new DonationRegistry(relayer);
        vm.stopBroadcast();
    }
}
