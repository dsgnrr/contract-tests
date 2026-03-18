const {ethers} = require("hardhat");

(
    async ()=>{
        const factory = await ethers.getContractFactory("Payments");
        const payments = await factory.deploy();

        await payments.waitForDeployment();

        console.log("Contract address: ", await payments.getAddress());
    }
)().catch((error)=>{
    console.error(error);
    process.exitCode = -1;
})