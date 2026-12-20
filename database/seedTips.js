
const pool = require("../config/db");

const tips = [
    {
        title: "Protect Your Electrical Appliances",
        content: "During a power outage, unplug sensitive appliances if it is safe to do so. Reconnect them when electricity supply has stabilized.",
        category: "Power Outages"
    },
    {
        title: "Use Generators Safely",
        content: "Always operate generators outdoors, away from doors, windows and vents. Never operate a generator inside your home or garage.",
        category: "Backup Power"
    },
    {
        title: "Avoid Overloading Electrical Sockets",
        content: "Avoid connecting too many appliances to one socket or extension board. Overloading can cause overheating and electrical fires.",
        category: "Electrical Safety"
    },
    {
        title: "Prepare an Emergency Lighting Kit",
        content: "Keep rechargeable lamps, flashlights and spare batteries available for unexpected power outages.",
        category: "Power Outages"
    },
    {
        title: "Stay Away from Fallen Power Lines",
        content: "Never touch or approach fallen electrical cables. Keep other people away and report the hazard to the electricity provider.",
        category: "Electrical Safety"
    },
    {
        title: "Respond Safely to Low Voltage",
        content: "Switch off sensitive appliances when voltage becomes unstable, if safe to do so. Contact a qualified electrician or your electricity provider if the problem continues.",
        category: "Electrical Safety"
    },
    {
        title: "Maintain Your Solar Power System",
        content: "Follow the manufacturer's maintenance instructions and arrange professional inspections of batteries, wiring and inverters.",
        category: "Backup Power"
    },
    {
        title: "Reduce Unnecessary Electricity Consumption",
        content: "Switch off lights and appliances when they are not needed. Consider using energy-efficient LED bulbs.",
        category: "Energy Saving"
    },
    {
        title: "Keep Your Refrigerator Closed",
        content: "During a power outage, minimize opening your refrigerator and freezer to help preserve cold temperatures.",
        category: "Power Outages"
    },
    {
        title: "Use Qualified Electricians",
        content: "Electrical repairs and installations should be performed by qualified professionals. Avoid attempting repairs on live electrical equipment.",
        category: "Electrical Safety"
    }
];


async function seedTips() {

    let client;

    try {

        client = await pool.connect();

        await client.query("BEGIN");

        for (const tip of tips) {

            await client.query(
                `INSERT INTO tips
                    (title, content, category, is_official)
                 SELECT $1::varchar(200), $2::text,
                        $3::varchar(100), FALSE
                 WHERE NOT EXISTS (
                     SELECT 1 FROM tips
                     WHERE title = $1::varchar(200)
                 )`,
                [
                    tip.title,
                    tip.content,
                    tip.category
                ]
            );

        }

        await client.query("COMMIT");

        console.log("Safety tips added successfully!");

    } catch (error) {

        if (client) {
            await client.query("ROLLBACK").catch(console.error);
        }

        console.error(error.message);
        process.exitCode = 1;

    } finally {

        if (client) {
            client.release();
        }

        await pool.end();
    }
}

seedTips();
