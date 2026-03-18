const { loadFixture } = require("@nomicfoundation/hardhat-toolbox/network-helpers");
const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("Payments", () => {
    const deploy = async () => {
        const [user1, user2] = await ethers.getSigners();

        const factory = await ethers.getContractFactory("Payments");
        const c_payments = await factory.deploy();
        await c_payments.waitForDeployment();

        return { c_payments, user1, user2 };
    }

    it("empty contract balance and contract address format is correct", async () => {
        const { c_payments, user1, user2 } = await loadFixture(deploy);

        console.log("Contract address: ", await c_payments.getAddress());

        console.log("User1 address:", await user1.address);
        console.log("User2 address:", await user2.address);

        console.log("User1 balance: ", await ethers.provider.getBalance(user1.address));
        console.log("User2 balance: ", await ethers.provider.getBalance(user2.address));

        const contract_address = await c_payments.getAddress();

        // expect("contract_address", "Contract address isn't correct").to.be.properAddress;
        expect(contract_address, "Contract address isn't correct").to.be.properAddress;

        const balance = await c_payments.get_current_balance();
        console.log("Contract balance: ", balance);
        expect(balance, "Contract balance must be: 0 ETH").to.be.eq(0);
    })

    it("pay function", async () => {
        const { c_payments, user1, user2 } = await loadFixture(deploy);

        const payment_value = 2000;
        const payment_message = "Hello from hardhat";

        await expect(()=> c_payments.pay(payment_message, { value: payment_value })).to.changeEtherBalance(user1, -payment_value);
        // await expect(()=> c_payments.pay(payment_message, { value: payment_value })).to.changeEtherBalance(user1, -1000);

        const contract_balance = await ethers.provider.getBalance(c_payments.target);
        console.log("Contract balance: ", contract_balance);
        // expect(contract_balance, "Contract balance must change after first payment").to.be.eq(payment_value+1);
        expect(contract_balance, "Contract balance must change after first payment").to.be.eq(payment_value);

        const payment_index = 0;
        const payment = await c_payments.get_payment(user1.address, payment_index);

        console.log("Payment: ", payment);

        const current_block = await ethers.provider.getBlock(
            await ethers.provider.getBlockNumber()
        );

        const user_adress1 = await user1.address;
        expect(payment.value, "Expected value and result are same").to.be.eq(payment_value);
        expect(payment.timestamp, "Expected timestamp and result are same").to.be.eq(current_block.timestamp);
        expect(payment.from, "Expected account address and result are same").to.be.eq(user_adress1);
        expect(payment.message, "Expected message and result are same").to.be.eq(payment_message);

        const wei_min = 1000;
        const reverted_message = "Transfered less than minimum";

        // await expect(c_payments.pay(payment_message, { value: wei_min})).to.be.revertedWith(reverted_message+1);
        await expect(c_payments.pay(payment_message, { value: wei_min})).to.be.revertedWith(reverted_message);

        const tx = await c_payments.connect(user2).pay(payment_message, {value: payment_value});

        const event_name = "NewPayment";
        await expect(tx).to.emit(c_payments, event_name).withArgs(user2.address, payment_value);
    })
})