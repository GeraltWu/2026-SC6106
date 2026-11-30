// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract SimpleVote {
    uint256 public yesVotes;
    uint256 public noVotes;
    mapping(address => bool) public hasVoted;

    event VoteCast(address indexed voter, bool yes);

    function vote(bool yes) external {
        require(!hasVoted[msg.sender], "Already voted");
        hasVoted[msg.sender] = true;

        if (yes) {
            yesVotes += 1;
        } else {
            noVotes += 1;
        }

        emit VoteCast(msg.sender, yes);
    }
}
