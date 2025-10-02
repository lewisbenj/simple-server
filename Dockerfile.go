FROM golang:1.19
WORKDIR /app
COPY microservice.go ./
RUN go mod init microservice
RUN go get github.com/gofiber/fiber/v2
RUN go build -o microservice
CMD ["./microservice"]