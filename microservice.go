package main

import (
    "fmt"
    "github.com/gofiber/fiber/v2"
    "strconv"
)

func main() {
    app := fiber.New()

    app.Get("/compute/:number", func(c *fiber.Ctx) error {
        num, err := strconv.Atoi(c.Params("number"))
        if err != nil {
            return c.Status(400).JSON(fiber.Map{"error": "Invalid number"})
        }
        // Simulate complex computation
        result := num * num
        return c.JSON(fiber.Map{
            "number": num,
            "result": result,
            "message": "Computed by Go microservice",
        })
    })

    app.Listen(":8080")
}