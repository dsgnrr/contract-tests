// SPDX-License-Identifier: MIT
pragma solidity >=0.8.2 <0.9.0;

contract Payments{

    event NewPayment(address indexed from, uint value);

    struct Payment{
        uint value;
        uint timestamp;
        address from;
        string message;
    }

    struct Transactions{
        uint total_payments;
        mapping (uint => Payment) payments;
    }

    // account(address) => list{Transactions} => Payment;

    mapping (address => Transactions) transactions;

    function get_current_balance() external view returns (uint) {
        return address(this).balance;
    }

    modifier min_payment(uint min) {
        require(msg.value >= min, "Transfered less than minimum");
        _;
    }

    function pay(string calldata message) external payable min_payment(2000){
        uint payment_number = transactions[msg.sender].total_payments;

        transactions[msg.sender].total_payments++;

        Payment memory new_payment = Payment(
            msg.value,
            block.timestamp,
            msg.sender,
            message
        );
        transactions[msg.sender].payments[payment_number] = new_payment;
        emit NewPayment(msg.sender, msg.value);
    }

    function get_payment(address from, uint payment_number) external view returns(Payment memory){
        return transactions[from].payments[payment_number];
    }
}